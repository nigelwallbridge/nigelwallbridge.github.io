# Results prototype 1

Staging only, based on the owner-reviewed production 1.23.0-rc.1. Production is not changed. Only football-recruitment opts into the resultView metadata and new presentation module. All 46 question definitions, original numerical step metadata, starting answers, mappings, weights and calculation modules are preserved. Other results and direct entry retain their existing view.

## Presentation

The recommendation and conditional decision-specific explanation are immediately visible. Six expandable sections follow: Why; What would change my decision; Explore the graph; Review or change my answers; Assumptions and limitations; The calculation. The Live Decision Panel is hidden on this example’s results screen only. Question entry retains it, and the perimeter always follows the original calculator status.

The original illustrative variation now changes the specified answer while retaining all other current answers. It says explicitly whether the recommendation changes. It is not labelled a calculated switching point and does not silently reset the example.

Graphs use the existing DeciderGraphs input/point/domain functions and the same DecisionMath calculator. They show intermediate scales, an equal-score line, current answers, verified switching markers and engine-derived resource boundaries. Reserve axes remain logarithmic and are disclosed as such; score axes are linear. A model score is not a monetary return. Slider/exact entry under the graph commits one existing answer and updates the result, answers and graph in place.

## Switching diagnostics

The probability diagnostic uses the existing engine threshold. The reserves diagnostic uses the unchanged SIGFI.resourceThresholds result and only exposes verified crossings up to the supported one-trillion money limit. Both sides are checked using the same calculator and must be admissible, resolved and opposite preferences. Touches, resource boundaries and unsupported/out-of-range roots are not presented as decision switches. Absence of an established crossing is qualified by the supported range, except cases where the existing engine diagnoses equality throughout or no finite crossing. This prototype supports the existing single-dimension, common-probability money configuration; do not extend its diagnostics to mixed/Extended decisions without appropriate existing-engine validation.

Baseline: A=80000000, B=-70000000, C=D=0, P=70%, N=150000000. Recruiting is preferred; utility difference 0.11062821255214547. Approximate reserves crossing 90777124.90853713; probability crossing 59.524366042557155%. Presentation: around £90.8 million / 59.5%. Independent 120-decimal checks confirm these locations. Values shown are rounded, not assertions of exact equality. All current answers, not only the original defaults, feed the diagnostics.

## Controls and editorial extension

moneyStep chooses convenient 1/2/2.5/5/10 increments yielding approximately 100–200 intervals where cents allow it. It applies only to opted-in monetary controls. It recomputes when the displayed range changes. Manual answers and the exact field are retained even if the native slider thumb lies at the nearest step. Reset restores the original ranges. Probability and emotion controls do not adopt monetary rules. The graph’s continuous native track quantises only deliberate user interaction and preserves exact entry.

The optional resultView configuration contains action labels, conditional reason variants, whyIntro/whyContext placeholders, modelling copy, outcome labels and graph terminology. A future Editorial Master table can maintain these stable fields next to each example’s questions. Do not copy football wording into unrelated decisions. The new renderer is shared/opt-in, not a second calculator or a dedicated football page. No Word master is overwritten in this experiment.

## Validation and release boundary

All 46 definitions remain unchanged apart from the football presentation metadata. The established 316-case independent audit, 184 earlier oracle fixtures and eight legacy suites pass. Fifteen additional football/boundary cases plus independent root checks pass. Browser tests cover the prototype, precise controls, graph interaction, offline use, the other 45 examples and 12 direct configurations. Physical iPhone testing is for owner review; viewport emulation is not a phone measurement. Keep production and legacy redirects unchanged until explicit approval.
