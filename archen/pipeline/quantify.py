"""Scientific flux quantification via Integrated Methane Enhancement (IME) (Blueprint Section 1 & 4)."""
from __future__ import annotations

import math
from typing import Any, Optional
from pydantic import BaseModel


class FluxResult(BaseModel):
    """Defensible emission rate estimate with full scientific uncertainty."""
    kg_per_hour: float
    tons_per_year: float
    uncertainty_pct: float
    min_kg_per_hour: float
    max_kg_per_hour: float
    method: str
    wind_speed_ms: float


class IMEQuantifier:
    """Calculates emission flux using cross-sectional Integrated Methane Enhancement."""

    @classmethod
    def quantify(
        cls,
        plume_area_m2: float,
        mean_enhancement_mol_m2: float,
        wind_speed_ms: float,
        length_scale_m: Optional[float] = None,
        wind_uncertainty_pct: float = 20.0,
    ) -> FluxResult:
        """Enforces Rule 4: requires wind input, calculates explicit uncertainty bounds."""
        if wind_speed_ms < 0.5:
            raise ValueError("Calm wind (< 0.5 m/s) invalid for IME advection quantification")

        # Molar mass of CH4 is ~0.01604 kg/mol
        ch4_molar_mass_kg = 0.016043
        total_moles = plume_area_m2 * mean_enhancement_mol_m2
        total_ch4_kg = total_moles * ch4_molar_mass_kg

        # Plume effective length scale L ~ sqrt(area) if not provided
        l_eff = length_scale_m or math.sqrt(plume_area_m2)
        if l_eff <= 0:
            l_eff = 100.0

        # Advection time scale tau = L / U
        tau_s = l_eff / wind_speed_ms
        q_kg_s = total_ch4_kg / tau_s
        kg_per_hr = q_kg_s * 3600.0
        tons_per_yr = (kg_per_hr * 8760.0) / 1000.0

        unc = wind_uncertainty_pct + 10.0  # Combined sensor + wind uncertainty
        min_kg = kg_per_hr * (1.0 - unc / 100.0)
        max_kg = kg_per_hr * (1.0 + unc / 100.0)

        return FluxResult(
            kg_per_hour=max(0.0, kg_per_hr),
            tons_per_year=max(0.0, tons_per_yr),
            uncertainty_pct=unc,
            min_kg_per_hour=max(0.0, min_kg),
            max_kg_per_hour=max(0.0, max_kg),
            method="Integrated Methane Enhancement (IME) Cross-Section",
            wind_speed_ms=wind_speed_ms,
        )
