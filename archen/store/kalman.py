"""Kalman filter for multi-pass satellite flux fusion."""
from __future__ import annotations
from dataclasses import dataclass


@dataclass
class KalmanState:
    x: float  # Smoothed emission flux estimate (kg/hr)
    P: float  # Error covariance
    Q: float = 50.0  # Process noise
    R: float = 100.0  # Measurement noise


def init_kalman(first_measurement: float, Q: float = 50.0, R: float = 100.0) -> KalmanState:
    return KalmanState(x=float(first_measurement), P=float(R), Q=float(Q), R=float(R))


def kalman_update(state: KalmanState, measurement: float) -> KalmanState:
    # Prediction step
    x_pred = state.x
    P_pred = state.P + state.Q
    # Update step
    K = P_pred / (P_pred + state.R)
    x_new = x_pred + K * (measurement - x_pred)
    P_new = (1.0 - K) * P_pred
    return KalmanState(x=x_new, P=P_new, Q=state.Q, R=state.R)
