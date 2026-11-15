# archen

> Cut methane emissions in tonnes within 3 years. Archen, a satellite plume-confirmation engine with a claim ladder and a test of whether a non-detection is informative, is one optional tool: use at most one Archen capability, or none.

Flow: Uppfinnaren · Inventor · 124 ideas · Exported 2026-11-14

## 🥇 The Doubt Dispatch — 12/15

The Doubt Dispatch — an honest satellite abstention turned into a field work order, and each crew finding turned back into an audit of that honesty.

*Originality 4 · Feasibility 4 · Impact 4.* Originality 4. Deferring to a human when unsure is standard selective prediction, and active-learning loops over field labels are standard ML ops. What is uncommon is the inversion: the abstention itself becomes the dispatch trigger rather than a defect to be suppressed, and the crew finding is spent on auditing the honesty of the abstention rather than the accuracy of the claim. In methane MRV, w

*🥇  set by hand*

`abstention` `methane evidence engine` `satellite claims` `store-and-forward`

Parents: a field-crew app that guides an inspector to the leak and then closes the loop with the next satellite pass × calibrated-abstaining-screening

## 🥇 Verification-Pay-Per-Resolution — 12/15

Switches the sale from data access to outcomes: a buyer pays only when Archen's outcome verifier confirms a plume went non-detect through a sustained observation window matching a pre-registered plan.

*Originality 4 · Feasibility 4 · Impact 4.* Pays only on verified leak closure, but depends on buyer willingness to pay per outcome.

*🥇  set by hand*

`escrow` `methane evidence engine` `satellite claims`

Parents: The Doubt Dispatch

## 🥇 Abstention Escrow Resolution Bounty — 11/15

Archen abstains from confirming plumes, holding the evidence in escrow; field crews claim the bounty only upon proving a fix, which resets the escrow and validates the abstention.

*Originality 4 · Feasibility 3 · Impact 4.* Novel escrow mechanism ties bounty to verified fixes, but abstaining from plume confirmation risks delaying urgent leak response.

*🥇  set by hand*

`abstention` `escrow` `methane evidence engine` `satellite claims`

Parents: The Doubt Dispatch × verified-fix release

## 🥇 Sealed receipt for claimed methane fixes — 10/15

Sell regulators, buyers and lenders a verification receipt that only passes a post-fix satellite pass if detection sensitivity meets a sealed threshold, turning every negative observation into a trusted record that accelerates verified fixes.

*Originality 3 · Feasibility 3 · Impact 4.* Strong: turns negative satellite observations into trusted records. Weak: unclear how sealed thresholds are enforced and who pays.

*🥇  set by hand*

`audit` `methane evidence engine` `satellite claims` `verification`

Seed

## 🥇 Active Verification of Methane Fixes — 10/15

A service for regulators and operators that closes leaks faster by turning non-detections into verified outcomes via sequential sampling and injection-recovery testing.

*Originality 3 · Feasibility 3 · Impact 4.* Strong fit to the goal with a clear mechanism, but sequential sampling and injection-recovery testing are operationally heavy and slow to pilot.

*🥇  set by hand*

`methane evidence engine` `satellite claims` `verification` `work order`

Seed

## 🥇 Sustained-Window Escrow for Verified Fixes — 11/15

Buyers and lenders release funds only when an Archen Receipt covers a sustained, multi-source window proving a leak is fixed, with unscheduled AI-planned passes preventing around-pass shutdowns.

*Originality 4 · Feasibility 3 · Impact 4.* Strong escrow mechanism tied to sustained evidence, but multi-source window and unscheduled passes add complexity.

*🥇  set by hand*

`escrow` `methane evidence engine` `satellite claims` `verification`

Seed

## 🥇 Persistent methane site ranking — 10/15

Rank facilities by expected tonnes avoided to focus scarce high-resolution looks. Uses Archen's calibrated abstention plus outcome verification; cuts methane in tonnes.

*Originality 3 · Feasibility 3 · Impact 4.* Strong fit to the goal by prioritizing high-avoidance sites, but relies on unproven abstention value and verification speed.

*🥇  set by hand*

`abstention` `methane evidence engine` `triage` `verification`

Seed

## 🥇 Program Impact Engine — 10/15

Verify whether individual methane mitigation programs actually cut tonnes using satellite data and causal methods on open data, with no new engineering needed.

*Originality 3 · Feasibility 3 · Impact 4.* Strength: uses existing satellite data and causal methods to verify real methane cuts. Weakness: causal attribution from open satellite data alone is hard and slow.

*🥇  set by hand*

`audit` `methane evidence engine` `satellite claims` `verification`

Seed

## 🥇 Owner finder — 9/15

Match localised plumes to candidate operators and regulators via open records, labelled as a hypothesis, so verified alerts reach the party who can cut the methane.

*Originality 3 · Feasibility 3 · Impact 3.* Strength: targets the party able to cut emissions; weakness: operator matching is uncertain and slow.

*🥇  set by hand*

`methane evidence engine` `triage` `verification`

Seed

## 🥈 calibrated-abstaining-screening — 11/15

Seed: Use a CH4Net-style learned plume detector as Archen's wide-area screening front-end that emits *calibrated, abstaining* "observed plume" claims — and use the paper's open 925-mask dataset as the testbed for whether that abstention is actually honest.

*Originality 3 · Feasibility 5 · Impact 3.* Originality 3: a learned plume detector as wide-area front-end is the obvious architecture, and calibrated selective prediction (risk-coverage curves, conformal-style abstention) is standard ML practice. What lifts it above a bare topic is the specific pairing — abstention treated as an auditable property of satellite claims rather than a UX nicety, with a fixed open benchmark used to test whether

`methane evidence engine` `satellite claims`

Seed · Source: https://amt.copernicus.org/articles/17/2583/2024

## 🥈 Inspector Doubt Work Order — 11/15

Field inspectors receive an Archen abstention as a prioritized work order to resolve with ground confirmation, turning uncertainty into directed action and feeding results back into Archen's honesty audit.

*Originality 3 · Feasibility 4 · Impact 4.* Strength: converts abstentions into actionable field work; weakness: relies on inspector adoption and ground-truth feedback loops.

`abstention` `methane evidence engine` `work order`

Parents: The Doubt Dispatch

## 🥈 Open Leak-Resolution Bounty — 11/15

Community groups fund resolution rewards; Archen's outcome verifier pays them only when sustained non-detection matches a pre-registered plan, shifting verification from passive to incentivized.

*Originality 4 · Feasibility 3 · Impact 4.* Incentivized bounty model is novel, but community funding and sustained verification are hard to scale.

`escrow` `methane evidence engine` `satellite claims`

Parents: Verification-Pay-Per-Resolution

## 🥈 Abstention Escrow Resolution Bounty — 11/15

Regulators and insurers fund a bounty pool. Archen's calibrated screening holds abstentions as escrowed claims; the verifier pays the bounty only when the observation window confirms the plume went non-detect.

*Originality 4 · Feasibility 3 · Impact 4.* Clear mechanism linking abstentions to verified fixes, but relies on insurers/regulators adopting a novel escrow model.

`abstention` `escrow` `methane evidence engine` `satellite claims`

Parents: Verification-Pay-Per-Resolution × calibrated-abstaining-screening

## 🥈 Buyer Leak-Fix Bounty — 11/15

Gas buyers fund bounties so Archen's abstention escrow pays only when a plume's non-detection is confirmed, speeding verified fixes.

*Originality 4 · Feasibility 3 · Impact 4.* Strong escrow mechanism tied to verified non-detection; weak because buyer-funded bounties may lack sustained participation.

`abstention` `escrow` `methane evidence engine` `satellite claims`

Parents: Abstention Escrow Resolution Bounty

## 🥈 Methane Insurance-Index Futures — 11/15

Traders and utilities hedge leak-resolution risk against a public, verifiable fix register instead of facility self-reports. Archen's abstention and sealed packages define what the index can and cannot settle.

*Originality 4 · Feasibility 3 · Impact 4.* Strong fit to the goal via verifiable settlement, but futures on leak fixes are a novel financial instrument with unclear demand.

`audit` `escrow` `methane evidence engine` `satellite claims`

Parents: Open Leak-Resolution Bounty

## 🥈 Abstention-Bounty Recovery Engine — 11/15

A calibrated abstention becomes a sealed evidence claim; a bounty crew fixes and independently corroborates it. This turns non-detections into field work orders and every find back into an audit of Archen's honesty.

*Originality 4 · Feasibility 3 · Impact 4.* Strength: turns abstentions into verified work orders; weakness: unclear how crews are dispatched and paid.

`abstention` `audit` `methane evidence engine` `work order`

Parents: The Doubt Dispatch × Aviation Black-Box Leak Dossier

## 🥈 Fix-Signature Verification Engine — 11/15

Verifies whether a reported leak fix actually worked by comparing pre- and post-fix plume signatures with calibrated abstention, for regulators and facility operators using Archen's outcome verifier.

*Originality 3 · Feasibility 4 · Impact 4.* Strong fit to the goal with calibrated abstention, but limited originality as it closely mirrors Archen's existing verifier role.

`abstention` `audit` `methane evidence engine` `work order`

Parents: End-of-leak verification for prolonged super-emitters × Inspector Doubt Work Order

## 🥈 Methane Resolution Insurance Escrow — 11/15

Bold leap changing who pays: an insurance product holding premiums in escrow that release only after an outcome verifier confirms a post-fix check was informative. Lenders and buyers fund this to enforce leak fixes, with abstention flags protecting against false claims.

*Originality 4 · Feasibility 3 · Impact 4.* Strong use of escrow and abstention to enforce fixes, but insurance underwriting for leak outcomes is complex and slow to pilot.

`abstention` `escrow` `methane evidence engine` `satellite claims`

Parents: a ledger converting published methane numbers into CO2e with stated factors and ranges

## 🥈 Abstention-Enforced Resolution Escrow — 11/15

Premiums sit in escrow and release only when an outcome verifier confirms a post-fix check was truly informative, converting every honest satellite abstention into a field work order that closes the loop.

*Originality 4 · Feasibility 3 · Impact 4.* Strong escrow incentive turns abstentions into work orders, but the escrow model is complex and may be slow to pilot.

`abstention` `escrow` `methane evidence engine` `work order`

Parents: Methane Resolution Insurance Escrow × The Doubt Dispatch

## 🥈 Lender Plume-Resolution Watch — 11/15

For lenders and bondholders, Archen's abstention escrow withholds covenant compliance only while a plume remains undetected and informative, then releases it once the outcome verifier confirms recovery.

*Originality 4 · Feasibility 3 · Impact 4.* Novel escrow mechanism tying covenant compliance to verified plume recovery, but relies on lenders accepting abstention as proof of compliance.

`abstention` `audit` `escrow` `satellite claims`

Parents: Buyer Leak-Fix Bounty

## 🥈 Regulator Priority Queue — 11/15

Regulators triage enforcement using Archen's claim ladder and abstention, funding only source-localised, corroborated plumes. Archen confirms anomalies and abstains from unverified claims. AI is essential to score and rank plumes across thousands of facilities. Success is measured by reduced time from plume detection to verified closure. It cannot attribute leaks to specific facilities from coarse data.

*Originality 3 · Feasibility 4 · Impact 4.* Strong fit with the goal via triage and abstention, but coarse data limits attribution and speed.

`methane evidence engine` `satellite claims` `triage` `verification`

Parents: Methane Insurance-Index Futures

## 🥈 Fix-Confirmed Escrow Watch — 11/15

A watch service for lenders and insurers that links plume-resolution escrows to a randomized abstention audit, so payments and covenants move only when non-detections are proven informative and a fix is confirmed.

*Originality 4 · Feasibility 3 · Impact 4.* Strong fit to the goal by tying escrow releases to verified fixes, but the randomized abstention audit adds unclear operational value.

`abstention` `audit` `escrow` `verification`

Parents: Lender Plume-Resolution Watch × Insurance-Claim Abstention Audit

## 🥈 Lender Plume-Resolution Watch — 11/15

Lenders release tranche funds only after a sustained Archen Receipt proves plume disappearance; unscheduled AI passes block around-pass shutdowns during escrow.

*Originality 4 · Feasibility 3 · Impact 4.* Strong escrow trigger using verified plume disappearance, but lender adoption and enforcement are uncertain.

`escrow` `methane evidence engine` `satellite claims` `verification`

Parents: Sustained-Window Escrow for Verified Fixes

## 🥈 Sealed Non-Detection Receipt for Methane Fixes — 11/15

Sell regulators and buyers a receipt that only passes when a post-fix satellite pass meets a sealed sensitivity threshold, converting non-detections into trusted records that accelerate verified fixes.

*Originality 4 · Feasibility 3 · Impact 4.* Strong: turns non-detection into a trusted receipt to speed verified fixes. Weak: relies on satellite pass timing, which may delay closure.

`methane evidence engine` `satellite claims` `tamper-evident` `verification`

Parents: Sealed receipt for claimed methane fixes × Active Verification of Methane Fixes

## 🥈 Receipt-Gated Escrow for Sustained Fixes — 11/15

Buyers and lenders release funds only when Archen seals a post-fix receipt over a sustained multi-source window, with AI-planned unscheduled passes blocking around-pass shutdowns. Non-detections become trusted evidence of repair.

*Originality 4 · Feasibility 3 · Impact 4.* Strong: ties payment to verified, sustained repair. Weak: multi-source satellite scheduling and escrow integration are complex to pilot quickly.

`escrow` `methane evidence engine` `satellite claims` `verification`

Parents: Sealed Non-Detection Receipt for Methane Fixes × Sustained-Window Escrow for Verified Fixes

## 🥈 Sustained-Sealed Fix Escrow — 11/15

Funds release only when an injection-recovery test confirms non-detection over a sustained multi-source window, using AI-planned passes to defeat shutdown timing. For buyers, lenders, and regulators seeking faster verified fixes.

*Originality 4 · Feasibility 3 · Impact 4.* Strength: escrow tied to sustained non-detection defeats timing tricks; weakness: multi-source window and injection-recovery testing are operationally hard.

`escrow` `methane evidence engine` `satellite claims` `verification`

Parents: Receipt-Gated Escrow for Sustained Fixes × Sealed Non-Detection Receipt for Methane Fixes

## 🥈 AI-Gated Injection Escrow — 11/15

Lenders and buyers fund repairs that release only after AI-scheduled injection-recovery passes prove non-detection, using sealed receipts as the gated mechanism.

*Originality 4 · Feasibility 3 · Impact 4.* Escrow gates repair funding on verified non-detection, but relies on injection-recovery proving absence of leaks.

`audit` `escrow` `methane evidence engine` `verification`

Parents: Lender Plume-Resolution Watch × Sustained-Sealed Fix Escrow

## 🥈 Escrow Receipt with Injection-Verified Seal — 11/15

Lenders release tranche funds only after a sealed receipt passes a post-fix satellite pass at a sensitivity threshold proven by injection-recovery tests, with unscheduled AI passes around scheduled ones.

*Originality 4 · Feasibility 3 · Impact 4.* Strong escrow mechanism ties funding to verified fixes, but satellite pass timing and injection-test logistics are operationally heavy.

`escrow` `methane evidence engine` `satellite claims` `verification`

Parents: Sealed receipt for claimed methane fixes × Lender Plume-Resolution Watch

## 🥈 Tranche-Locked Injection Receipt — 11/15

Lenders release repair funds only when an injection-verified Archen receipt proves the plume is gone after a pre-registered fix plan, tying capital release to a testable non-detection.

*Originality 4 · Feasibility 3 · Impact 4.* Strong: ties capital release to verified plume disappearance. Weak: methane plumes are transient, so non-detection may not prove the fix worked.

`escrow` `methane evidence engine` `satellite claims` `verification`

Parents: Plume-Verification Bounty × Lender Plume-Resolution Watch

## 🥈 Injection-Recovery Covenant Release — 11/15

Pays lenders and insurers automatically only when Archen's outcome verifier proves a non-detection is informative, releasing loan covenants and accelerating verified fixes.

*Originality 4 · Feasibility 3 · Impact 4.* Strong: ties finance to verified non-detections. Weak: relies on Archen's unproven informative-non-detection claim.

`escrow` `methane evidence engine` `satellite claims` `verification`

Parents: Lender Escrow Injection Bounty × Resolution-Confirmed Plume Escrow

## 🥈 Plume-Closed Lender Escrow — 11/15

Lenders fund methane repairs and release each tranche only after a registered satellite non-detection passes Archen's outcome verifier, proving the non-detection is informative.

*Originality 4 · Feasibility 3 · Impact 4.* Strong escrow mechanism ties funding to verified non-detections, but relies on satellite coverage and repair timelines within 3 years.

`escrow` `methane evidence engine` `satellite claims` `verification`

Parents: AI-Gated Injection Escrow × Lender-Enforced Plume Escrow

## 🥉 One More Look: abstention that buys the observation which would end the argument — 10/15

Most methane cases die in the gap between 'something is there' and 'we can prove what and where'. Close that gap with a standing escalation: whenever wide-area screening raises an anomaly Archen cannot yet climb past, Archen doesn't just abstain — it issues a specific, priced next look at a commercial high-resolution satellite, with a pre-registered rule for what that look would settle, and a sealed evidence package that both sides of the argument can audit.

*Originality 3 · Feasibility 3 · Impact 4.* The idea specifies a real mechanism: Archen’s abstention becomes a trigger for a priced, pre-registered high-resolution satellite tasking, with a tamper-evident, escrowed, clear-signed evidence package that both sides can audit. That is a known value-of-information/escalation pattern applied to methane verification, not a wholly new mechanism, so originality 3. It is buildable with existing commer

`clear-signing` `escrow` `tamper-evident`

Seed

## 🥉 End-of-leak verification for prolonged super-emitters — 10/15

For a documented super-emitter like the Karaturun blowout, the open question is not whether it leaked but when it actually stopped. Seed idea: an end-of-leak verification package that turns a messy multi-satellite time series into a calibrated statement about whether emission has ceased, so a reported fix can be checked instead of assumed.

*Originality 3 · Feasibility 3 · Impact 4.* Strength: verifies when a super-emitter actually stopped, matching the board's goal. Weakness: still vague on the calibration method and data sources.

`abstention` `methane evidence engine` `satellite claims` `work order`

Seed · Source: https://open-science.unesco.org/records/0071n-ah914

## 🥉 The uncertainty budget (an abstention flag that survives the reporting chain) — 10/15

an operator's measurement, reporting and verification lead emits a machine-readable uncertainty budget for each screening result that separates methane from other retrieval variance, stating detection limit, confidence, and an explicit abstention flag, and carries that flag unchanged through the reporting chain so that any report which drops the flag while keeping the signal is detected and rejected before submission

*Originality 3 · Feasibility 4 · Impact 3.* The idea is a known measurement-uncertainty/abstention concept applied to satellite methane MRV, with a specific control: a machine-readable uncertainty budget whose abstention flag is carried unchanged through the reporting chain, and reports that keep the signal but drop the flag are rejected before submission. That is a genuine but not radical mechanism. It is feasible with existing metadata sc

`methane evidence engine` `tamper-evident`

Parents: calibrated-abstaining-screening

## 🥉 Buyer-Compliance Evidence Subscription — 10/15

Monthly methane-compliance packages for gas buyers, using Archen's claim ladder to rank supplier sites by evidence strength.

*Originality 3 · Feasibility 4 · Impact 3.* Strong fit: ranks suppliers by evidence strength, but unclear how it accelerates verified fixes.

`abstention` `methane evidence engine` `satellite claims`

Parents: A revenue-generating AI service built on Archen that methane-regulated gas buyers and lenders would pay for.

## 🥉 Insurance-Claims Risk Scoring from Satellite Evidence — 10/15

Lender risk scores for methane liabilities borrow insurance-claims loss-curve modeling from actuarial science to price exposure.

*Originality 3 · Feasibility 4 · Impact 3.* Strong use of Archen's abstention for credible risk scoring, but it is a derivative application rather than a direct leak-fix accelerator.

`escrow` `methane evidence engine` `satellite claims`

Parents: A revenue-generating AI service built on Archen that methane-regulated gas buyers and lenders would pay for.

## 🥉 Abstention-Collateral Resolution — 10/15

Regulators escrow a penalty until a pre-registered observation confirms resolution; abstentions auto-trigger field work orders to close the gap.

*Originality 3 · Feasibility 3 · Impact 4.* Escrowed penalties tied to satellite confirmation are a strong enforcement mechanism, but relying on abstentions to auto-trigger field work may be operationally heavy.

`abstention` `escrow` `methane evidence engine` `work order`

Parents: Verification-Pay-Per-Resolution × Inspector Doubt Work Order

## 🥉 Lender Leak-Resolution Insurance — 10/15

Banks and lenders pay only when Archen confirms a pledged site's plume went non-detect over a pre-registered window, turning verified fixes into loan terms.

*Originality 3 · Feasibility 3 · Impact 4.* Strong: ties loan terms to verified fixes. Weak: slow satellite revisit and lender adoption may delay impact.

`escrow` `methane evidence engine` `satellite claims` `work order`

Parents: Verification-Pay-Per-Resolution

## 🥉 Clinical-Trial Abstention Audit — 10/15

Borrowing the independent data-monitoring committee from clinical trials, an external review panel audits Archen abstentions to validate whether abstention patterns are honest.

*Originality 3 · Feasibility 4 · Impact 3.* Strength: independent audit of abstention honesty. Weakness: unclear how it speeds verified fixes.

`abstention` `audit` `methane evidence engine`

Parents: Inspector Doubt Work Order

## 🥉 Bounty-Paid Source Fix — 10/15

A bold shift where fixers bid to close verified leaks, selling resolution speed rather than evidence, with Archen outcome verification confirming the fix independently.

*Originality 3 · Feasibility 3 · Impact 4.* Independent outcome verification via Archen is a strong mechanism, but a bid-based fixer market adds operational complexity and unclear incentives.

`escrow` `methane evidence engine` `work order`

Parents: Inspector Doubt Work Order

## 🥉 Forensic Chain-of-Custody Leak File — 10/15

Borrows forensic evidence-logging: each plume gets a sealed audit trail; Archen's sealed evidence package becomes court-admissible proof of fix.

*Originality 3 · Feasibility 3 · Impact 4.* Strong fit to the goal via court-admissible proof of fix, but unclear how the sealed trail is technically implemented and enforced.

`audit` `methane evidence engine` `tamper-evident` `work order`

Parents: Abstention Escrow Resolution Bounty

## 🥉 Self-Verifying Leak Fix Bounty — 10/15

Archen's abstention escrow now runs its own outcome verifier; the bounty auto-pays only when Archen's injection-recovery test confirms the leak ended.

*Originality 3 · Feasibility 3 · Impact 4.* Strong: ties payment to verified fix. Weak: satellite-only verification may miss small or intermittent leaks.

`abstention` `escrow` `methane evidence engine` `satellite claims`

Parents: Abstention Escrow Resolution Bounty

## 🥉 Lender-Enforced Plume Escrow — 10/15

Lenders release repair capital only when a pre-registered observation confirms sustained non-detection. Archen's outcome verifier validates each tranche, converting evidence into funding triggers.

*Originality 3 · Feasibility 3 · Impact 4.* Strong fit to the goal by tying funding to verified non-detection, but relies on lenders accepting satellite evidence as a legal trigger.

`escrow` `methane evidence engine` `satellite claims` `work order`

Parents: Open Leak-Resolution Bounty

## 🥉 Lender Plume-Resolution Watch — 10/15

For private lenders financing gas assets, this service escalates only Archen-sealed, high-confidence plume findings into covenant-trigger reviews, driving faster repair to protect collateral value.

*Originality 3 · Feasibility 4 · Impact 3.* Strong fit: ties verified plumes to lender covenants, but narrow to one stakeholder group.

`methane evidence engine` `satellite claims` `work order`

Parents: An AI satellite evidence engine that confirms methane plumes, says only what the evidence supports, abstains when unsure

## 🥉 Abstention-Collateral Resolution — 10/15

Lenders withhold escrowed funds on flagged wells; Archen screening abstains until a pre-registered observation confirms or clears the plume, releasing collateral once verified.

*Originality 3 · Feasibility 3 · Impact 4.* Strong escrow mechanism, but unclear how abstention and collateral release are technically enforced.

`abstention` `escrow` `methane evidence engine`

Parents: calibrated-abstaining-screening × Insurance-Claims Risk Scoring from Satellite Evidence

## 🥉 a closed loop where payment or penalty releases only after an informative post-fix check — 10/15

*Originality 3 · Feasibility 3 · Impact 4.* Escrow tied to verified post-fix checks accelerates leak closure, but relies on satellite revisit timing and third-party compliance.

`audit` `escrow` `methane evidence engine` `satellite claims`

Seed

## 🥉 Forensic Evidence Locker for Methane — 10/15

Borrows forensic chain-of-custody protocols to produce tamper-evident, reproducible evidence packages for methane leak investigations, aimed at legal teams and regulators needing court-admissible documentation. Sealed evidence packaging ensures integrity, while AI timestamps and hashes every observation.

*Originality 3 · Feasibility 4 · Impact 3.* Strong legal-grade evidence trail, but unclear how it accelerates verified fixes beyond documentation.

`audit` `methane evidence engine` `tamper-evident` `work order`

Parents: a ledger converting published methane numbers into CO2e with stated factors and ranges

## 🥉 Waste Site Priority Triage — 10/15

For city waste departments, ranks open leaks by urgency and verifies them using Archen's confirmation plus abstention, so the teams fixing sites get ordered, evidence-backed work lists.

*Originality 3 · Feasibility 3 · Impact 4.* Strong evidence-backed triage, but feasibility is limited by Archen's current scope and city integration.

`abstention` `methane evidence engine` `triage` `work order`

Parents: a verification guide for city waste departments with honest "satellites cannot see this" answers

## 🥉 Satellite-Based Clinical Audit — 10/15

For regulators, borrows a clinical trial's independent monitoring board to audit Archen's abstention decisions against sealed evidence, testing whether non-detections are truly informative.

*Originality 4 · Feasibility 3 · Impact 3.* Novel audit mechanism for abstentions, but unclear how it accelerates verified fixes.

`abstention` `audit` `methane evidence engine`

Parents: a verification guide for city waste departments with honest "satellites cannot see this" answers

## 🥉 Leak-Resolution Guarantee — 10/15

Changes verification from post-hoc checks to a guaranteed-fix contract where a trusted verifier must deliver a sealed Archen evidence package before any payment is released.

*Originality 3 · Feasibility 3 · Impact 4.* Strong escrow model tying payment to verified fixes, but unclear how the verifier is selected and enforced.

`audit` `escrow` `methane evidence engine` `work order`

Parents: a verification guide for city waste departments with honest "satellites cannot see this" answers

## 🥉 Abstention Escrow Rehearsal — 10/15

Regulators escrow abstained plumes; a rehearsed attrition audit verifies the uncertainty budget survives to the decision point, releasing bounty only after an informative post-fix check.

*Originality 4 · Feasibility 3 · Impact 3.* Novel escrow-and-audit mechanism for abstained plumes, but unclear how the rehearsal audit is technically executed.

`abstention` `audit` `escrow` `methane evidence engine`

Parents: Abstention Escrow Resolution Bounty × Flag Attrition Rehearsal

## 🥉 Covenant-Abstention Escrow Watch — 10/15

Private lenders fund leak-resolution escrows; Archen's calibrated screening holds funds unless a high-confidence plume is observed, releasing only for verified fixes.

*Originality 3 · Feasibility 3 · Impact 4.* Strong fit: verified fixes via escrow and abstention. Weakness: private lender adoption and satellite revisit timing are uncertain.

`abstention` `escrow` `methane evidence engine` `satellite claims`

Parents: Lender Plume-Resolution Watch × calibrated-abstaining-screening

## 🥉 Lender Escrow Injection Bounty — 10/15

Pays lenders and bidders automatically only when an injection-recovery test proves a source plume went non-detect, accelerating verified fixes.

*Originality 3 · Feasibility 3 · Impact 4.* Strong escrow mechanism tied to verified plume closure, but unclear how lenders/bidders are identified and incentivized.

`escrow` `methane evidence engine` `satellite claims` `work order`

Parents: Lender Leak-Resolution Insurance × Self-Verifying Leak Fix Bounty

## 🥉 Community Plume-Verification Bounty — 10/15

For community groups, buyers fund bounties but locals supply ground context and fix reports, with Archen's sealed evidence packages proving non-detection is informative before any payment releases.

*Originality 3 · Feasibility 3 · Impact 4.* Strong use of Archen's abstention and sealed evidence; weak because bounty mechanics and local incentives are vague.

`bounty` `escrow` `methane evidence engine` `verification`

Parents: Buyer Leak-Fix Bounty

## 🥉 Community-Certified Fix Watch — 10/15

Local community groups act as first responders using Archen's outcome verifier to confirm post-fix states before declaring resolution. Archen's injection-recovery tests determine whether non-detection is informative. AI is essential to interpret low-resolution recovery data for non-experts. Success is measured by community-verified fix rates exceeding facility self-reports. It cannot attribute leaks to facilities from coarse satellite data.

*Originality 3 · Feasibility 3 · Impact 4.* Strength: community verification closes the gap between detection and confirmed fix. Weakness: coarse satellite data limits attribution and resolution certainty.

`bounty` `methane evidence engine` `triage` `verification`

Parents: Methane Insurance-Index Futures

## 🥉 Resolution-Confirmed Plume Escrow — 10/15

Pays only after Archen's outcome verifier proves the post-fix non-detection was informative; funds held in escrow, released by lenders and insurers.

*Originality 3 · Feasibility 3 · Impact 4.* Escrow tied to verified post-fix non-detection aligns with the goal, but enforcement and data access are unclear.

`escrow` `methane evidence engine` `satellite claims` `verification`

Parents: Methane Resolution Insurance Escrow × Fix-Confirmed Escrow Watch

## 🥉 Resolution-Confidence Risk Score — 10/15

Dynamic lender insurance score for methane liability that updates with each Archen evidence state, from plume confirmation through verified recovery, letting capital release only on verified fix.

*Originality 3 · Feasibility 3 · Impact 4.* Strong fit: ties capital release to verified fixes, but lender adoption and data access are uncertain.

`audit` `escrow` `methane evidence engine` `verification`

Parents: Lender Plume-Resolution Watch × Insurance-Claims Risk Scoring from Satellite Evidence

## 🥉 Regulator Abstention Queue — 10/15

Regulators receive abstention events as evidence that a site needs inspection, with a sealed abstention package and follow-up verification, turning uncertainty into priority work.

*Originality 3 · Feasibility 4 · Impact 3.* Strength: turns abstention into actionable inspection priority; weakness: unclear how regulators integrate it into existing workflows.

`abstention` `triage` `verification` `work order`

Parents: Abstention-Bounty Recovery Engine

## 🥉 Injection-Verified Lender Escrow — 10/15

Pays lenders and bondholders automatically only when Archen's outcome verifier proves a source plume went non-detect, accelerating verified fixes for the facility operator.

*Originality 4 · Feasibility 3 · Impact 3.* Strong fit: ties funding to verified plume closure, but narrow scope limits impact beyond regulated operators.

`escrow` `methane evidence engine` `verification`

Parents: Lender Escrow Injection Bounty × Lender Plume-Resolution Watch

## 🥉 Abstention-Quality Incentive Bond — 10/15

Buyers buy a bond whose coupon rises with an external audit of Archen abstentions, funding escrow payouts only when injection-recovery tests prove a plume truly ended.

*Originality 4 · Feasibility 3 · Impact 3.* Novel incentive design, but unclear how it accelerates fixes versus existing audits.

`abstention` `audit` `escrow` `verification`

Parents: Buyer Leak-Fix Bounty × Clinical-Trial Abstention Audit

## 🥉 Abstention-Purchase Resolution Watch — 10/15

Communities bid to buy the next satellite look Archen abstains on, turning abstention into a funded observation that confirms plumes and pushes leaks toward verified fixes faster.

*Originality 4 · Feasibility 3 · Impact 3.* Novel funding mechanism turns abstention into a bounty, but community bidding adds complexity and may not speed fixes.

`abstention` `bounty` `satellite claims` `verification`

Parents: One More Look: abstention that buys the observation which would end the argument × Community-Led Sealed Evidence Auctions

## 🥉 Aviation Pre-Flight Briefing for Methane — 10/15

Borrowing aviation's pre-flight briefing, Archen generates a risk briefing for inspectors who plan site visits, integrating plume confirmation, abstention warnings, and outcome-verifier readiness.

*Originality 3 · Feasibility 4 · Impact 3.* Strength: novel, aviation-style briefing for inspectors. Weakness: unclear how it speeds verified fixes beyond scheduling.

`abstention` `methane evidence engine` `triage` `verification`

Parents: Sustained-Window Escrow for Verified Fixes

## 🥉 Community Plume-Verification Bounty — 10/15

Community groups fund their own AI-planned unscheduled passes to catch shutdown avoidance, releasing a sealed evidence package once Archen confirms the plume persisted past the claimed fix.

*Originality 3 · Feasibility 3 · Impact 4.* Strong: community-funded, evidence-verified bounties accelerate leak fixes. Weak: unscheduled satellite passes and sealed packages are operationally complex.

`bounty` `methane evidence engine` `satellite claims` `verification`

Parents: Sustained-Window Escrow for Verified Fixes

## 🥉 Adaptive Fix Verification — 10/15

For lenders and operators, an adaptive sequence of post-fix passes that escalates only when earlier checks are uninformative, with AI selecting the optimal revisit and geometry.

*Originality 3 · Feasibility 3 · Impact 4.* Strength: adaptive verification sequence tailored to lenders/operators. Weakness: vague on how AI selects revisit geometry and what data drives escalation.

`methane evidence engine` `triage` `verification` `work order`

Parents: Sustained-Window Escrow for Verified Fixes × Active Verification of Methane Fixes

## 🥉 Plume-Closed Escrow with AI Pass — 10/15

Buyers, lenders and regulators fund repairs upfront, then release payment only after an AI-planned sustained pass confirms closure through a sealed sensitivity threshold.

*Originality 3 · Feasibility 3 · Impact 4.* Strong escrow mechanism tied to verified closure, but unclear how AI plans the sustained pass and who funds repairs upfront.

`escrow` `methane evidence engine` `satellite claims` `verification`

Parents: Sustained-Window Escrow for Verified Fixes × Sealed receipt for claimed methane fixes

## 🥉 Verified Impact Ranking for Methane — 10/15

Rank mitigation programs by expected tonnes avoided so scarce high-resolution looks target the highest-impact candidates, using Archen's calibrated abstention and injection-recovery verification.

*Originality 3 · Feasibility 3 · Impact 4.* Strength: targets highest-impact methane sources with calibrated abstention. Weakness: relies on two Archen capabilities, exceeding the one-capability limit.

`abstention` `methane evidence engine` `triage` `verification`

Parents: Persistent methane site ranking × Program Impact Engine

## 🥉 Injection-Backed Fix Window Release — 10/15

Lenders release repair funds only when Archen's injection-recovery verifier confirms a sustained non-detection is genuinely informative, gating the window with unscheduled AI passes.

*Originality 3 · Feasibility 3 · Impact 4.* Gates repair funds on a verified informative non-detection, but relies on an unproven verification mechanism.

`escrow` `methane evidence engine` `verification`

Parents: verified-fix release × Sustained-Window Escrow for Verified Fixes

## 🥉 Abstention-Gated Verification Release — 10/15

Funds release only when Archen's injection-recovery test confirms the abstention was meaningful, connecting the sealed evidence to a fixed site for asset managers and lenders.

*Originality 3 · Feasibility 3 · Impact 4.* Strength: links funding to verified methane evidence; weakness: relies on a single optional tool and unclear recovery mechanism.

`abstention` `escrow` `methane evidence engine` `verification`

Parents: Sustained-Sealed Fix Escrow × Abstention Escrow Resolution Bounty

## 🥉 Program-Triggered Lender Fix Watch — 10/15

Banks release loan tranches when Archen confirms pledged sites' plumes went non-detect over pre-registered windows, funded by program budgets rather than lenders.

*Originality 3 · Feasibility 3 · Impact 4.* Strong fit to the goal via verified non-detections, but relies on lenders and satellite coverage being aligned.

`escrow` `methane evidence engine` `verification`

Parents: Program Impact Engine × Lender Leak-Resolution Insurance

## 🥉 Buyer-Gated Sealed Receipts — 10/15

Sell off-takers receipts that only pass when a post-fix satellite pass meets a sealed sensitivity threshold, so buyers can claim verified reductions.

*Originality 3 · Feasibility 3 · Impact 4.* Strength: buyer-gated receipts tie payment to post-fix satellite proof. Weakness: satellite revisit timing and sensitivity thresholds may delay or block claims within 3 years.

`escrow` `methane evidence engine` `satellite claims` `verification`

Parents: Sealed receipt for claimed methane fixes

## 🥉 Abstention-Gated Satellite Upgrade — 10/15

Insurers pay for a high-resolution follow-up only when Archen abstains at a specific claim level, converting uncertainty into a purchased observation that proves or kills a leak claim.

*Originality 4 · Feasibility 3 · Impact 3.* Innovative abstention-gated funding, but high-resolution follow-ups may be too slow for a 3-year tonne target.

`abstention` `methane evidence engine` `satellite claims` `verification`

Parents: One More Look: abstention that buys the observation which would end the argument × Methane Resolution Insurance Escrow

## 🥉 verified-fix release — 9/15

post-fix observation as a pay gate

*Originality 3 · Feasibility 3 · Impact 3.* This is an escrow-style pay-for-verified-outcome mechanism: payment is released only after Archen’s post-fix observation confirms the leak ended. It fits the board goal by tying money to verified repair and using Archen’s evidence and abstention as the release condition. It is a known concept—milestone or escrow payment—applied to methane leak repair, so originality is moderate. It could be pilote

`escrow`

Seed

## 🥉 a field-crew app that guides an inspector to the leak and then closes the loop with the next satellite pass — 9/15

*Originality 2 · Feasibility 4 · Impact 3.* The idea is a concrete field workflow, but it is essentially a known mobile inspection app plus satellite verification; it does not propose a non-obvious mechanism. It is feasible with existing satellite data, mobile devices, and crew workflows, and could be piloted within months if Archen APIs and revisit schedules are available. It fits the board’s goal directly by shortening the path from detec

`store-and-forward`

Seed

## 🥉 The Recovery Receipt: proving a methane alert was resolved, not just issued — 9/15

A fix-verification layer that closes the loop MARS leaves open: after a plume alert fires, Archen's outcome verifier answers the question everyone skips — did the emission actually stop, or did we just stop looking?

*Originality 3 · Feasibility 3 · Impact 3.* The Recovery Receipt is a known idea—fix verification / outcome confirmation—applied in a genuinely new context: closing the loop after a satellite methane alert. It is not a bare topic, but the mechanism is not especially non-obvious; it is essentially follow-up evidence plus a verification layer. Feasibility is hard but plausible with existing satellite methane detection and follow-up observatio

`dead man s switch` `tamper-evident`

Seed

## 🥉 Shadow-mode enforcement (rehearsing enforcement on last year's data) — 9/15

a regulator's enforcement screening unit runs the abstaining detector in shadow mode over all incoming submissions for one full reporting cycle before it is allowed to touch a live case, with a published rule that any flag the system would have raised is reviewed under exactly the procedure that will later apply to a live flag, so that the enforcement procedure is debugged on retrospective data where a mistake costs nothing

*Originality 3 · Feasibility 3 · Impact 3.* Originality: 3/5. Shadow-mode testing is a known AI deployment and regtech pattern; applying it to methane enforcement screening, with a published rule that retrospective flags go through the exact future live procedure, is a genuine but not radical new context. It is more process design than a non-obvious mechanism.

Feasibility: 3/5. No new science is needed: the methane evidence engine and abst

`methane evidence engine` `satellite claims`

Parents: calibrated-abstaining-screening

## 🥉 The Threshold Ticket: a forecast-scheduled verification window whose detection threshold is sealed before the pass, so a — 9/15

Fuse Idea 1 (the uncertainty budget whose abstention flag survives the reporting chain) with Idea 2 (a forecast of the best days to verify a site, learned from venting cycles). The fusion is The Threshold Ticket. The specific connecting mechanism is a required detection limit, fixed and sealed before the satellite pass, that is computed FROM the vent-cycle forecast and later compared AGAINST the achieved detection limit in the uncertainty budget. The forecast does not hand over a date. It hands over a number: how small a release this pass must be able to see for a blank frame to count as evide

*Originality 3 · Feasibility 3 · Impact 3.* The idea is clear enough to judge: it proposes a pre-sealed detection threshold for a satellite verification pass, where the threshold is derived from a vent-cycle forecast and later checked against the achieved detection limit in the uncertainty budget. This is not a bare topic; it specifies a concrete evidentiary mechanism. It fits the board goal reasonably well because it strengthens the methan

`key store` `methane evidence engine` `satellite claims` `tamper-evident`

Parents: The uncertainty budget (an abstention flag that survives the reporting chain) × a methane weather forecast of the best days to verify a site learning when a site vents in cycles to predict the next re

## 🥉 The Detection-Limited Recovery Receipt — 9/15

The Detection-Limited Recovery Receipt: a recovery claim that is itself an uncertainty budget — it certifies an alert as resolved only when the post-fix pass was sensitive enough to have seen the leak had it continued, and otherwise emits an abstention flag that survives the reporting chain.

*Originality 3 · Feasibility 3 · Impact 3.* The idea is specific: it turns a recovery claim into an uncertainty budget and makes abstention survive the reporting chain. That is a known measurement/AI pattern applied to methane MRV, so it is not a bare topic but not a wholly new mechanism. It fits the board goal well as a verification layer on Archen: it prevents “resolved” claims when the post-fix pass could not have detected a continuing l

`abstention` `methane evidence engine` `satellite claims`

Parents: The Recovery Receipt: proving a methane alert was resolved, not just issued × The uncertainty budget (an abstention flag that survives the reporting chain)

## 🥉 Flag Attrition Rehearsal — 9/15

The Flag Attrition Rehearsal: a regulator runs the abstaining detector over one full retrospective reporting cycle and measures, hash by hash, whether each emitted uncertainty budget arrives intact at the enforcement decision point — no flag touches a live case until its signal class has a published attrition rate and a closed defect list.

*Originality 3 · Feasibility 4 · Impact 2.* Originality 3: shadow-mode validation plus tamper-evident lineage is standard practice in aviation and pharmacovigilance; the fresh part is treating each emitted uncertainty budget as a tracked object with a per-signal-class attrition rate as the publication gate. That is a known concept in a new context, not a new mechanism. Feasibility 4: retrospective cycles of satellite claims are already arch

`abstention` `methane evidence engine` `satellite claims` `tamper-evident`

Parents: The uncertainty budget (an abstention flag that survives the reporting chain) × Shadow-mode enforcement (rehearsing enforcement on last year's data)

## 🥉 Community-Led Sealed Evidence Auctions — 9/15

Bidders submit sealed verification requests for sites, using Archen's outcome verifier to test whether non-detections are informative.

*Originality 3 · Feasibility 3 · Impact 3.* Novel auction mechanism for verification, but unclear how it accelerates verified fixes.

`abstention` `methane evidence engine` `satellite claims`

Parents: A revenue-generating AI service built on Archen that methane-regulated gas buyers and lenders would pay for.

## 🥉 Incident-Board Leak Reviews — 9/15

Adapting aviation incident investigation, every unresolved Archen anomaly becomes a sealed case file with independent reviewers reconstructing the evidence chain to find where detection failed or improved.

*Originality 3 · Feasibility 3 · Impact 3.* Strength: structured root-cause reviews of detection failures; weakness: slow, manual process unlikely to accelerate verified fixes.

`abstention` `methane evidence engine` `satellite claims`

Parents: The Doubt Dispatch

## 🥉 Aviation-Style Leak Incident Board — 9/15

Aviation incident investigation borrows its blind root-cause board: a sealed evidence package is reviewed independently after each confirmed resolution to find recurring systemic failures.

*Originality 3 · Feasibility 3 · Impact 3.* Strong fit to the goal by adding systemic root-cause review, but the idea is vague about how the evidence package is built and fed to Archen.

`abstention` `methane evidence engine` `tamper-evident` `work order`

Parents: Verification-Pay-Per-Resolution

## 🥉 Plume-Verification Bounty — 9/15

Community groups fund rewards paid by Archen only when its outcome verifier confirms sustained non-detection against a pre-registered fix plan, turning passive screening into incentivized resolution.

*Originality 3 · Feasibility 3 · Impact 3.* Strong: ties community funding to verified fixes. Weak: relies on community groups to pre-register plans and fund rewards.

`escrow` `methane evidence engine` `satellite claims` `work order`

Parents: Open Leak-Resolution Bounty × End-of-leak verification for prolonged super-emitters

## 🥉 Regulator Work-Order Engine — 9/15

For pipeline regulators, this converts Archen abstentions into prioritized field work orders, forcing ground confirmation and closing the verification loop faster.

*Originality 3 · Feasibility 3 · Impact 3.* Strength: turns abstentions into prioritized work orders; weakness: unclear how it speeds actual fixes beyond scheduling.

`abstention` `methane evidence engine` `work order`

Parents: Inspector Doubt Work Order

## 🥉 Aviation Black-Box Leak Dossier — 9/15

Every confirmed plume creates a sealed, chronological evidence chain—like an aviation incident board—so the owner, verifier, and funder all read the same causal timeline. Core work: sealed evidence and outcome verifier.

*Originality 3 · Feasibility 3 · Impact 3.* Strong tamper-evident evidence chain for methane leaks; unclear how it speeds verified fixes beyond documentation.

`audit` `methane evidence engine` `tamper-evident`

Parents: Open Leak-Resolution Bounty

## 🥉 Aviation Pre-Flight Leak Briefing — 9/15

For terminal and midstream operators, this borrows the aviation pre-flight briefing to deliver a sealed, calibrated Archen plume report before production, with the claim ladder dictating required action.

*Originality 3 · Feasibility 3 · Impact 3.* Novel aviation-style briefing format with calibrated claims, but unclear how it changes operator behavior or speeds fixes.

`audit` `methane evidence engine` `satellite claims` `work order`

Parents: An AI satellite evidence engine that confirms methane plumes, says only what the evidence supports, abstains when unsure

## 🥉 Fix-Verification Insurance Payouts — 9/15

For risk-averse operators, this changes verification from a report to a trigger: Archen's outcome verifier confirms the plume is gone, then an automated, evidence-backed payout reduces remediation cost.

*Originality 3 · Feasibility 3 · Impact 3.* Strong evidence-backed trigger, but insurance underwriting for satellite-verified leaks is unproven and slow to scale.

`audit` `escrow` `methane evidence engine` `satellite claims`

Parents: An AI satellite evidence engine that confirms methane plumes, says only what the evidence supports, abstains when unsure

## 🥉 Monsoon-aware methane alerting — 9/15

Regional monsoon windows filter false alarms so only verified plumes trigger alerts, speeding leaks to confirmed fixes.

*Originality 3 · Feasibility 3 · Impact 3.* Strength: monsoon filtering reduces false alarms; weakness: relies on unproven weather-leak correlation and adds latency.

`abstention` `methane evidence engine` `satellite claims` `work order`

Seed

## 🥉 CO2e Conversion Ledger for Methane — 9/15

A registry translating published methane emissions into CO2e using declared factors and uncertainty ranges, for carbon market auditors seeking standardized accounting. AI aligns source metadata with factor tables and flags inconsistent claims across reports.

*Originality 2 · Feasibility 4 · Impact 3.* Standardized CO2e accounting is useful for auditors, but it does not directly accelerate verified fixes of methane leaks.

`audit` `co2e` `ledger` `methane evidence engine`

Parents: a ledger converting published methane numbers into CO2e with stated factors and ranges

## 🥉 Escrowed Abatement Watch — 9/15

Monitors prolonged super-emitters after a reported fix by escalating abstained anomalies into bought high-resolution confirmations, paying only on informative post-fix evidence.

*Originality 3 · Feasibility 3 · Impact 3.* Strong escrow-on-evidence model, but unclear how it integrates with Archen's existing workflow.

`abstention` `audit` `escrow` `satellite claims`

Parents: One More Look: abstention that buys the observation which would end the argument × End-of-leak verification for prolonged super-emitters

## 🥉 Insurance-Claim Abstention Audit — 9/15

For methane risk insurers, borrow the independent-audit mechanism of clinical trials: a blind, randomized sample of abstentions is re-tested by a separate model to validate whether non-detections are genuinely informative.

*Originality 3 · Feasibility 3 · Impact 3.* Strong audit mechanism for insurer confidence, but blind re-testing of abstentions is expensive and may not speed fixes.

`abstention` `audit` `methane evidence engine` `satellite claims`

Parents: Buyer Leak-Fix Bounty

## 🥉 Abstention-Backed Leak Fix Escrow — 9/15

An escrowed insurance fund where payouts only release when the outcome verifier confirms an informative post-fix non-detection. Calibration abstention prevents false claims, forcing faster verified fixes.

*Originality 3 · Feasibility 3 · Impact 3.* Strong escrow incentive, but unclear how abstention and escrow integrate with Archen's existing workflow.

`abstention` `escrow` `satellite claims` `verification`

Parents: Methane Resolution Insurance Escrow × calibrated-abstaining-screening

## 🥉 Plume-Triggered Repair Escrow — 9/15

Private lenders fund repair escrows that fund only when Archen's sealed plume findings cross into covenants. Archen's outcome verifier then confirms the leak actually ended before releasing funds.

*Originality 3 · Feasibility 3 · Impact 3.* Strong fit to the goal, but funding only after a plume is confirmed may delay urgent repairs.

`escrow` `methane evidence engine` `satellite claims` `verification`

Parents: Insurance-Claims Risk Scoring from Satellite Evidence × Lender Plume-Resolution Watch

## 🥉 Aviation Pre-Flight Briefing — 9/15

Facility operators receive mandatory pre-shift briefings on known methane plumes, borrowing aviation's pre-flight checklist mechanism. Archen provides sealed evidence packages for each flagged site. AI is essential to integrate real-time satellite alerts with operational schedules. Success is measured by faster corrective action after briefing. It cannot measure emission rates or prove a leak was fixed.

*Originality 3 · Feasibility 3 · Impact 3.* Strong fit to the goal via mandatory briefings, but vague on how AI integrates alerts with schedules and cannot verify fixes.

`methane evidence engine` `triage` `verification` `work order`

Parents: Methane Insurance-Index Futures

## 🥉 Aviation Incident-Review Leak Dossier — 9/15

Borrows the independent investigation board's cause-analysis mechanism: an AI-analyzed leak dossier traces plume evidence through the claim ladder to a verified fix or honest non-detection.

*Originality 3 · Feasibility 3 · Impact 3.* Strong fit to the board's goal by applying an independent investigation mechanism to methane plumes; weak because the aviation analogy is vague and adds little beyond the engine itself.

`methane evidence engine` `satellite claims` `triage` `verification`

Parents: Abstention-Bounty Recovery Engine

## 🥉 Community Abstention Witness Network — 9/15

Local groups receive abstention alerts as work orders, corroborate them on the ground, and seal evidence, shifting who acts from satellite-only to verified community-satellite pairs.

*Originality 3 · Feasibility 3 · Impact 3.* Strength: turns abstention alerts into verified community fixes. Weakness: unclear how local groups are organized, trained, or compensated.

`abstention` `bounty` `verification` `work order`

Parents: Abstention-Bounty Recovery Engine

## 🥉 Abstention-Backed Triage Escrow — 9/15

For city waste departments, escrowed repair funds release only after the outcome verifier confirms a post-fix check was informative, using triage-ranked plumes so teams get ordered, evidence-backed work lists.

*Originality 3 · Feasibility 3 · Impact 3.* Escrow release tied to verified post-fix checks is a strong mechanism, but it assumes waste departments already have triage-ranked plumes and will adopt the workflow.

`escrow` `triage` `verification` `work order`

Parents: Methane Resolution Insurance Escrow × Waste Site Priority Triage

## 🥉 Owner-to-Program Impact Bridge — 9/15

Fuse operator targeting with program evaluation by routing verified operator plumes into existing mitigation programs, then measuring those programs' effects on the same operators using Archen's plume confirmation and non-detection test.

*Originality 3 · Feasibility 3 · Impact 3.* Strong link between operator plumes and mitigation programs, but impact is limited by reliance on a single optional tool and unclear measurement scope.

`methane evidence engine` `triage` `verification`

Parents: Owner finder × Program Impact Engine

## 🥉 Verified-Impact Uncertainty Gating — 9/15

An operator's per-result uncertainty budget gates which candidate sites enter Archen's verified impact ranking, so only detections with informative non-detections drive scarce high-resolution mitigation targeting.

*Originality 3 · Feasibility 3 · Impact 3.* Strength: gates high-resolution targeting to informative results. Weakness: adds complexity without directly cutting tonnes.

`methane evidence engine` `satellite claims` `triage`

Parents: The uncertainty budget (an abstention flag that survives the reporting chain) × Verified Impact Ranking for Methane

## 🥉 Lender Plume-Risk Covenant — 9/15

On-lenders get Archen's abstention output as a covenant trigger: if the outcome verifier confirms a fix, the lender releases tranche funding.

*Originality 3 · Feasibility 3 · Impact 3.* Uses one Archen capability to tie funding to verified fixes, but methane verification is slow and may not cut tonnes within 3 years.

`abstention` `escrow` `methane evidence engine` `verification`

Parents: Abstention Escrow Resolution Bounty

## 🥉 Insurer Premium-Duty Watch — 9/15

Insurers use Archen's claim ladder to rank policyholders; a sealed evidence package for a confirmed leak triggers a premium-duty notice and repair mandate.

*Originality 3 · Feasibility 3 · Impact 3.* Strength: uses satellite methane evidence to enforce repairs; weakness: insurer premium duty is indirect and may not cut tonnes fast enough.

`audit` `methane evidence engine` `satellite claims`

Parents: Abstention Escrow Resolution Bounty

## 🥉 Offtaker Supply-Certificate Gate — 9/15

Offtakers require sellers to post Archen's sealed, injection-verified evidence as a condition for methane-lowered supply certificates, shifting verification from self-report to third-party receipt.

*Originality 3 · Feasibility 3 · Impact 3.* Strength: shifts verification to third-party receipt; weakness: satellite plume confirmation alone cannot prove injection-level emissions.

`methane evidence engine` `satellite claims` `verification`

Parents: Abstention Escrow Resolution Bounty

## 🥉 Abstention-Weighted Fix Watch — 9/15

Rank sites by expected tonnes avoided, then buy resolution only on abstained anomalies post-fix. Owner-verified abatement, paid on informative non-detections.

*Originality 3 · Feasibility 3 · Impact 3.* Strength: cost-efficient verification via abstention-weighted satellite checks. Weakness: owner-verified abatement lacks independent audit, risking inflated claims.

`abstention` `methane evidence engine` `satellite claims` `verification`

Parents: Persistent methane site ranking × Escrowed Abatement Watch

## 🥉 Receipt-as-Covenant — 9/15

Let lenders release tranche payments only on a sealed receipt, shifting who acts from the operator to the capital stack.

*Originality 3 · Feasibility 4 · Impact 2.* Strength: shifts enforcement to capital stack via sealed receipts. Weakness: no methane measurement, so it does not serve the board's goal.

`audit` `escrow` `verification`

Parents: Sealed receipt for claimed methane fixes

## 🥉 Doubt-First Verification Release — 9/15

Funds release only when Archen's injection-recovery test confirms an honest abstention led to a verified field fix, connecting sealed evidence to a fixed asset for lenders.

*Originality 3 · Feasibility 3 · Impact 3.* Strength: ties funding to verified fixes via Archen; weakness: slow, narrow impact for a 3-year tonne target.

`abstention` `escrow` `methane evidence engine` `verification`

Parents: Abstention-Gated Verification Release × The Doubt Dispatch

## 🥉 Injection-Recovery Fix Auction — 9/15

A competitive fix auction where bidders commit to repairs within an injection-verified window; Archen non-detections, proven informative by injection-recovery, release funds only after sustained closure. User: mid-size producer seeking fast, cheap leak closure. Core work: Archen's outcome verifier plus claim ladder. AI essential in planning the injection-recovery test and scheduling unplanned passes. Success: verified tonnes abated per auction, faster than baseline. Cannot claim: facility attribution, emission-rate measurement, or that the fix persists beyond the verified window.

*Originality 3 · Feasibility 3 · Impact 3.* Strong: verified tonnes abated via injection-recovery and claim ladder. Weak: cannot prove facility attribution or long-term persistence, limiting impact.

`bounty` `escrow` `methane evidence engine` `verification`

Parents: Bounty-Paid Source Fix × Receipt-Gated Escrow for Sustained Fixes

## a map showing where satellites can and cannot verify a methane claim, by date community groups produce court-ready seale — 8/15

*Originality 3 · Feasibility 3 · Impact 2.* ORIGINALITY 3 — A satellite coverage/detection-limit map is standard in methane remote sensing; anyone in the field has seen revisit-frequency and minimum-detectable-flux layers. What is mildly fresh here is inverting it: publishing the negative space, i.e. turning Archen's abstention boundary into the product surface rather than showing detections. That is a known concept in a new context, not a

`clear-signing` `escrow` `one-way counter` `tamper-evident`

Seed

## Verified-fix closure service for methane leaks — 8/15

Stop at detection, start at closure. Turn 'reported fixed' into 'evidence-supported ended' by testing whether a later non-detection actually means anything.

*Originality 3 · Feasibility 2 · Impact 3.* Not a bare topic: it reframes leak response around closure and asks whether a later non-detection is actually informative. That is a known verification concept applied to satellite methane evidence, but no non-obvious mechanism is specified. As written, the core test is underspecified: it does not say how it distinguishes a true non-detection from poor revisit, cloud, wind, detection-limit, or sou

`methane evidence engine` `satellite claims`

Seed

## The limits annex (a negative claim that ships with every product) — 8/15

for a regulator's technical review team that must decide whether to accept an operator's monitoring record, attach a public technical annex to every screening product stating, for each scene, the retrieval's demonstrated detection threshold, the surface and wind conditions that limited it, and an explicit list of what the product cannot support, so that no downstream user can convert a screening layer into an enforcement or attribution finding by innocent over-reading

*Originality 3 · Feasibility 3 · Impact 2.* The idea is concrete: every screening product would ship with a public, scene-level limits annex stating the demonstrated detection threshold, the surface and wind conditions that limited retrieval, and an explicit list of claims the product cannot support. This fits the board’s emphasis on evidence-bounded satellite claims and abstaining when unsure. It is not highly original because limitations

`methane evidence engine` `satellite claims`

Parents: calibrated-abstaining-screening

## a ledger converting published methane numbers into CO2e with stated factors and ranges — 8/15

*Originality 2 · Feasibility 4 · Impact 2.* Strength: transparent CO2e conversion with stated factors. Weakness: does not use Archen to verify or accelerate leak fixes, so it barely serves the board's goal.

`audit` `co2e` `ledger` `methane evidence engine`

Seed

## Regulator-Validated Abstention Audit — 8/15

A regulator-funded external panel audits Archen abstentions to validate enforcement honesty, triaging only source-localised plumes for fast verified fixes.

*Originality 3 · Feasibility 2 · Impact 3.* Strength: aligns with the goal by triaging source-localised plumes; weakness: vague mechanism and unclear feasibility of regulator-funded audits.

`abstention` `audit` `methane evidence engine` `triage`

Parents: Clinical-Trial Abstention Audit × Regulator Priority Queue

## Triage Owner Match — 8/15

Rank sites by expected tonnes avoided, then pass the top candidates as owner hypotheses to the party who can cut methane, without naming a facility for coarse data.

*Originality 2 · Feasibility 3 · Impact 3.* Strength: prioritizes high-impact sites without exposing coarse data; weakness: vague mechanism and no methane-specific tool used.

`methane evidence engine` `triage` `verification` `work order`

Parents: Owner finder × Persistent methane site ranking

## Injection-Gated Covenant Release — 8/15

Lenders release covenants only after Archen's outcome verifier proves a non-detection is informative via injection-recovery, gating compliance on reproducible evidence, not merely absence.

*Originality 3 · Feasibility 2 · Impact 3.* Strength: ties covenant release to reproducible non-detection evidence. Weakness: injection-recovery testing is technically demanding and slow.

`methane evidence engine` `satellite claims` `verification`

Parents: Escrow Receipt with Injection-Verified Seal × Lender Plume-Resolution Watch

## Sustained Receipt Window — 8/15

Extend the receipt so the sealed post-fix pass must repeat across a sustained window, converting repeated non-detections into a trusted fix record.

*Originality 3 · Feasibility 3 · Impact 2.* Strength: converts repeated non-detections into trusted methane fix records; weakness: unclear how it cuts tonnes within 3 years.

`audit` `methane evidence engine` `verification`

Parents: Sealed receipt for claimed methane fixes

## A revenue-generating AI service built on Archen that methane-regulated gas buyers and lenders would pay for. — 7/15

*Originality 2 · Feasibility 2 · Impact 3.* Strong fit with the goal, but the idea is vague about what the AI actually does and how it drives faster verified fixes.

`abstention` `methane evidence engine` `satellite claims`

Seed

## An AI satellite evidence engine that confirms methane plumes, says only what the evidence supports, abstains when unsure — 7/15

*Originality 2 · Feasibility 3 · Impact 2.* Strong abstention discipline, but the idea is a bare restatement of the engine with no path to verified fixes.

`abstention` `methane evidence engine` `satellite claims`

Seed

## Color-coded methane evidence-triage dashboard — 7/15

distilled seed idea from the monsoon-watch source, steered to the Archen goal

*Originality 2 · Feasibility 3 · Impact 2.* Originality 2: a traffic-light triage board is the default pattern of every ops/SOC/monitoring console; pointing it at satellite claims from a methane evidence engine is a known concept in a new context, not a new mechanism. Nothing here is non-obvious — colour is a presentation choice, not a way of deciding anything. Feasibility 3: a read-only dashboard over Archen's output is weeks of ordinary f

`methane evidence engine` `satellite claims`

Seed

## The abstention flag as collateral: a screening signal held in escrow until a pre-registered observation closes it — 7/15

Flag Escrow

*Originality 3 · Feasibility 2 · Impact 2.* Originality 3: applying escrow/collateral to an AI abstention flag is a known concept in a new context, but the mechanism remains metaphorical rather than a concrete design. Feasibility 2: as written, it does not say what the pre-registered observation is, who holds or closes the escrow, or what happens after closure; it is a workflow sketch, not a buildable pilot. Impact 2: it could reduce lost u

`abstention` `escrow` `methane evidence engine` `satellite claims`

Parents: The uncertainty budget (an abstention flag that survives the reporting chain) × One More Look: abstention that buys the observation which would end the argument

## a verification guide for city waste departments with honest "satellites cannot see this" answers — 7/15

*Originality 3 · Feasibility 2 · Impact 2.* Honest abstention is a genuine strength, but the idea is vague about how it actually accelerates verified fixes.

`abstention` `audit` `methane evidence engine` `work order`

Seed

## a methane weather forecast of the best days to verify a site learning when a site vents in cycles to predict the next re — 6/15

*Originality 2 · Feasibility 2 · Impact 2.* As written, this is a methane verification-scheduling/forecasting idea, not an Archen-based service: it does not say what data it uses, what it outputs, or how it gets a detected leak to a verified fix. Predicting intermittent vent cycles to choose verification days is a known concept applied to a useful context, but the idea is truncated ('next re...') and vague. It could become a useful componen

`store-and-forward`

Seed

## The Escalation Line Item (close variation, sharpened for a pipeline regulator's LDAR program manager) — 6/15

A regulator's escalation budget: every abstention is pre-priced, pre-scheduled, and filed as a compliance record before the pass happens.

*Originality 2 · Feasibility 2 · Impact 2.* Originality 2/5: it is a known compliance/budgeting device—an escalation line item—applied to Archen abstentions, not a non-obvious mechanism. Feasibility 2/5: as written it is vague; it does not say how abstentions are identified, priced, scheduled, or filed, nor how the record changes the pass. Impact 2/5: it may help a regulator’s LDAR program manager manage uncertainty, but it is an indirect g

`escrow`

Parents: One More Look: abstention that buys the observation which would end the argument

## a training simulator where an AI critic argues against an analyst's claim — 5/15

*Originality 2 · Feasibility 2 · Impact 1.* The idea is a known adversarial-training pattern—an AI critic challenging an analyst’s claim—without a specific Archen methane context. As written it is vague about what claims are simulated, how evidence is scored, and how it connects to plume confirmation, abstention, or leak-end testing. An LLM-based critic could be prototyped, but the lack of domain and evaluation detail keeps feasibility at 2

Seed

## The Rehearsal Docket — 5/15

placeholder

*Originality 1 · Feasibility 2 · Impact 2.* “The Rehearsal Docket: placeholder” is not an idea yet: it gives only a title and explicitly marks the content as a placeholder. There is no described mechanism, no workflow, and no stated use of Archen or satellite claims, so it cannot be judged as serving the board’s goal of getting detected methane leaks to a verified fix faster. Originality is 1 because it is a bare label; feasibility and impa

Parents: Shadow-mode enforcement (rehearsing enforcement on last year's data) × An AI satellite evidence engine that confirms methane plumes, says only what the evidence supports, abstains when unsure

## The Back-Look Rehearsal — 4/15

I'd call the concept the Back-Look Rehearsal, and the single mechanism that welds the two ideas together is the settle slip.

*Originality 2 · Feasibility 1 · Impact 1.* The idea is only a name plus an undefined “settle slip”; it does not say what actually happens, how Archen / the methane evidence engine is used, how satellite claims are checked, or how a verified fix is accelerated. As written it is too vague to pilot and does not clearly serve the board’s goal.

`methane evidence engine` `satellite claims`

Parents: Shadow-mode enforcement (rehearsing enforcement on last year's data) × One More Look: abstention that buys the observation which would end the argument

## The Calibrated Threshold Ticket — 3/15

The Calibrated Threshold Ticket

*Originality 1 · Feasibility 1 · Impact 1.* As written, this is only a repeated title, not an idea. It does not say what the ticket is, who issues it, what threshold is calibrated, what evidence it carries, how it is verified, or how it connects to Archen, the methane evidence engine, satellite claims, and a verified fix. There is no mechanism, workflow, or pilot path, so feasibility cannot be credited; impact is unclear and does not serve

`clear-signing` `methane evidence engine` `satellite claims` `tamper-evident`

Parents: calibrated-abstaining-screening × The Threshold Ticket: a forecast-scheduled verification window whose detection threshold is sealed before the pass, so a
