"""Transparent academic matching and college recommendation service."""

from typing import List, Optional, Tuple

from app.models.college import College


def compute_college_match(
    college: College,
    gre_score: int,
    toefl_score: int,
    cgpa: float,
    university_rating: int,
    predicted_probability: Optional[float] = None,
) -> Tuple[float, str, str, List[str]]:
    """
    Evaluate academic compatibility between a student's metrics and a college's stored criteria.

    Returns:
      - matching_score (0 - 100)
      - recommendation_category ("Ambitious Colleges" | "Target Colleges" | "Safer Options")
      - compatibility_summary (human-readable explanation)
      - requirement_gaps (list of specific threshold gaps, if any)
    """
    gaps: List[str] = []

    # Normalized sub-scores centered at 100 when meeting requirements, scaled for surpluses/deficits
    gre_diff = gre_score - college.min_gre
    toefl_diff = toefl_score - college.min_toefl
    cgpa_diff = round(cgpa - college.min_cgpa, 2)
    rating_diff = university_rating - college.min_university_rating

    if gre_diff < 0:
        gaps.append(f"GRE is {abs(gre_diff)} points below threshold ({college.min_gre})")
    if toefl_diff < 0:
        gaps.append(f"TOEFL is {abs(toefl_diff)} points below threshold ({college.min_toefl})")
    if cgpa_diff < 0:
        gaps.append(f"CGPA is {abs(cgpa_diff):.2f} below threshold ({college.min_cgpa:.2f})")
    if rating_diff < 0:
        gaps.append(
            f"Undergraduate university rating ({university_rating}) is below preferred ({college.min_university_rating})"
        )

    # Component scores in [0, 100]
    gre_component = max(0.0, min(100.0, 80.0 + gre_diff * 1.6))
    toefl_component = max(0.0, min(100.0, 80.0 + toefl_diff * 2.5))
    cgpa_component = max(0.0, min(100.0, 80.0 + cgpa_diff * 22.0))
    rating_component = max(0.0, min(100.0, 80.0 + rating_diff * 10.0))

    # Weighted compatibility score (CGPA and GRE weighted highest)
    score = (
        0.38 * cgpa_component
        + 0.34 * gre_component
        + 0.18 * toefl_component
        + 0.10 * rating_component
    )

    # Blend slightly with ML predicted probability if available (10% weight)
    if predicted_probability is not None:
        score = 0.90 * score + 0.10 * (predicted_probability * 100.0)

    matching_score = round(max(0.0, min(100.0, score)), 1)

    # Transparent categorization based on meeting thresholds and margin
    meets_all_core = gre_diff >= 0 and toefl_diff >= 0 and cgpa_diff >= 0
    strong_margin = gre_diff >= 6 and toefl_diff >= 4 and cgpa_diff >= 0.4

    if meets_all_core and strong_margin and matching_score >= 86.0:
        category = "Safer Options"
        summary = (
            f"Your GRE (+{gre_diff}), TOEFL (+{toefl_diff}), and CGPA (+{cgpa_diff:.2f}) exceed "
            f"this college's stored minimum criteria with a comfortable margin."
        )
    elif meets_all_core or (matching_score >= 70.0 and len(gaps) <= 1 and cgpa_diff >= -0.25 and gre_diff >= -5):
        category = "Target Colleges"
        if meets_all_core:
            summary = (
                "Your profile meets the stored minimum GRE, TOEFL, and CGPA requirements, "
                "making this a well-aligned target option."
            )
        else:
            summary = (
                "Your academic profile is close to the stored thresholds with only a narrow gap, "
                "placing this in your Target range."
            )
    else:
        category = "Ambitious Colleges"
        summary = (
            "One or more stored thresholds exceed your current scores, making this an ambitious reach option."
        )

    return matching_score, category, summary, gaps
