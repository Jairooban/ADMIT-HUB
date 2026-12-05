"""Clearly labelled sample college dataset seeder (Admin-editable)."""

from sqlalchemy.orm import Session

from app.models.college import College
from app.models.course import Course

SAMPLE_COLLEGES = [
    {
        "name": "Northbridge Institute of Technology",
        "location": "Boston, MA",
        "country": "United States",
        "website": "https://example.edu/northbridge-tech",
        "description": "Sample research-intensive engineering and computer science university profile. Administrators can replace these thresholds with verified admissions data.",
        "tuition_fee_usd": 56000,
        "tuition_notes": "Sample annual graduate tuition estimate (USD)",
        "min_gre": 328,
        "min_toefl": 108,
        "min_cgpa": 9.1,
        "min_university_rating": 4,
        "acceptance_rate": 11.5,
        "courses": [
            {"name": "M.S. in Computer Science", "degree_level": "MS", "duration_months": 24, "tuition_fee_usd": 56000},
            {"name": "M.S. in Artificial Intelligence", "degree_level": "MS", "duration_months": 24, "tuition_fee_usd": 58000},
            {"name": "M.S. in Data Science", "degree_level": "MS", "duration_months": 18, "tuition_fee_usd": 54000},
        ],
    },
    {
        "name": "Pacific Crest University",
        "location": "San Jose, CA",
        "country": "United States",
        "website": "https://example.edu/pacific-crest",
        "description": "Sample graduate STEM institution located near major technology hubs. Replaceable by administrator.",
        "tuition_fee_usd": 42000,
        "tuition_notes": "Sample annual graduate tuition estimate (USD)",
        "min_gre": 315,
        "min_toefl": 100,
        "min_cgpa": 8.4,
        "min_university_rating": 3,
        "acceptance_rate": 26.0,
        "courses": [
            {"name": "M.S. in Software Engineering", "degree_level": "MS", "duration_months": 24, "tuition_fee_usd": 42000},
            {"name": "M.S. in Cloud & Distributed Systems", "degree_level": "MS", "duration_months": 24, "tuition_fee_usd": 43500},
        ],
    },
    {
        "name": "Maple Leaf Graduate University",
        "location": "Toronto, ON",
        "country": "Canada",
        "website": "https://example.edu/maple-leaf",
        "description": "Sample Canadian graduate research university offering funded and course-based MS programs.",
        "tuition_fee_usd": 31000,
        "tuition_notes": "Sample annual international tuition estimate (USD equivalent)",
        "min_gre": 318,
        "min_toefl": 102,
        "min_cgpa": 8.6,
        "min_university_rating": 3,
        "acceptance_rate": 21.0,
        "courses": [
            {"name": "M.Sc. in Applied Computing", "degree_level": "MSc", "duration_months": 16, "tuition_fee_usd": 31000},
            {"name": "M.Eng. in Electrical & Computer Engineering", "degree_level": "MEng", "duration_months": 18, "tuition_fee_usd": 32500},
        ],
    },
    {
        "name": "Thames Valley School of Computing",
        "location": "London",
        "country": "United Kingdom",
        "website": "https://example.edu/thames-valley",
        "description": "Sample UK postgraduate institution with one-year intensive MSc degrees.",
        "tuition_fee_usd": 39500,
        "tuition_notes": "Sample annual international tuition estimate (USD equivalent)",
        "min_gre": 312,
        "min_toefl": 100,
        "min_cgpa": 8.2,
        "min_university_rating": 3,
        "acceptance_rate": 29.0,
        "courses": [
            {"name": "M.Sc. in Machine Learning", "degree_level": "MSc", "duration_months": 12, "tuition_fee_usd": 39500},
            {"name": "M.Sc. in Financial Technology", "degree_level": "MSc", "duration_months": 12, "tuition_fee_usd": 41000},
        ],
    },
    {
        "name": "Rhine Technical Academy",
        "location": "Munich",
        "country": "Germany",
        "website": "https://example.edu/rhine-tech",
        "description": "Sample European technical university with low administrative fees and strong engineering focus.",
        "tuition_fee_usd": 4500,
        "tuition_notes": "Sample annual semester/admin fee estimate (USD equivalent)",
        "min_gre": 310,
        "min_toefl": 96,
        "min_cgpa": 8.1,
        "min_university_rating": 3,
        "acceptance_rate": 32.0,
        "courses": [
            {"name": "M.Sc. in Informatics", "degree_level": "MSc", "duration_months": 24, "tuition_fee_usd": 4500},
            {"name": "M.Sc. in Robotics & Autonomous Systems", "degree_level": "MSc", "duration_months": 24, "tuition_fee_usd": 4500},
        ],
    },
    {
        "name": "Heartland State Polytechnic",
        "location": "Dallas, TX",
        "country": "United States",
        "website": "https://example.edu/heartland-poly",
        "description": "Sample accessible graduate engineering university with flexible admission pathways.",
        "tuition_fee_usd": 27500,
        "tuition_notes": "Sample annual graduate tuition estimate (USD)",
        "min_gre": 300,
        "min_toefl": 88,
        "min_cgpa": 7.4,
        "min_university_rating": 2,
        "acceptance_rate": 52.0,
        "courses": [
            {"name": "M.S. in Information Technology & Management", "degree_level": "MS", "duration_months": 24, "tuition_fee_usd": 27500},
            {"name": "M.S. in Computer Engineering", "degree_level": "MS", "duration_months": 24, "tuition_fee_usd": 28000},
        ],
    },
    {
        "name": "Southern Cross University of Science",
        "location": "Melbourne",
        "country": "Australia",
        "website": "https://example.edu/southern-cross",
        "description": "Sample Australian graduate technology institution offering industry-linked coursework.",
        "tuition_fee_usd": 34000,
        "tuition_notes": "Sample annual international tuition estimate (USD equivalent)",
        "min_gre": 304,
        "min_toefl": 92,
        "min_cgpa": 7.6,
        "min_university_rating": 2,
        "acceptance_rate": 46.0,
        "courses": [
            {"name": "Master of Information Technology", "degree_level": "MIT", "duration_months": 24, "tuition_fee_usd": 34000},
            {"name": "Master of Data Analytics", "degree_level": "MDA", "duration_months": 24, "tuition_fee_usd": 34500},
        ],
    },
    {
        "name": "Great Lakes Research University",
        "location": "Ann Arbor, MI",
        "country": "United States",
        "website": "https://example.edu/great-lakes",
        "description": "Sample selective public research institution with high competition for graduate assistantships.",
        "tuition_fee_usd": 49500,
        "tuition_notes": "Sample annual non-resident graduate tuition estimate (USD)",
        "min_gre": 322,
        "min_toefl": 104,
        "min_cgpa": 8.8,
        "min_university_rating": 4,
        "acceptance_rate": 17.5,
        "courses": [
            {"name": "M.S. in Data Science & Engineering", "degree_level": "MS", "duration_months": 24, "tuition_fee_usd": 49500},
            {"name": "M.S. in Cybersecurity", "degree_level": "MS", "duration_months": 24, "tuition_fee_usd": 48000},
        ],
    },
    {
        "name": "Emerald Isle Institute of Informatics",
        "location": "Dublin",
        "country": "Ireland",
        "website": "https://example.edu/emerald-isle",
        "description": "Sample European computing graduate school with strong industry placement connections.",
        "tuition_fee_usd": 24500,
        "tuition_notes": "Sample annual international tuition estimate (USD equivalent)",
        "min_gre": 298,
        "min_toefl": 90,
        "min_cgpa": 7.3,
        "min_university_rating": 2,
        "acceptance_rate": 55.0,
        "courses": [
            {"name": "M.Sc. in Cloud Computing", "degree_level": "MSc", "duration_months": 12, "tuition_fee_usd": 24500},
            {"name": "M.Sc. in Data & Computational Science", "degree_level": "MSc", "duration_months": 12, "tuition_fee_usd": 25000},
        ],
    },
    {
        "name": "Alpine Federal School of Engineering",
        "location": "Zurich",
        "country": "Switzerland",
        "website": "https://example.edu/alpine-federal",
        "description": "Sample highly selective European research institution emphasizing strong CGPA and research background.",
        "tuition_fee_usd": 3200,
        "tuition_notes": "Sample annual tuition estimate (USD equivalent)",
        "min_gre": 330,
        "min_toefl": 110,
        "min_cgpa": 9.3,
        "min_university_rating": 5,
        "acceptance_rate": 9.0,
        "courses": [
            {"name": "M.Sc. in Computer Science", "degree_level": "MSc", "duration_months": 24, "tuition_fee_usd": 3200},
            {"name": "M.Sc. in Computational Science", "degree_level": "MSc", "duration_months": 24, "tuition_fee_usd": 3200},
        ],
    },
]


def seed_sample_colleges(db: Session) -> int:
    """Insert clearly labelled sample colleges if the Colleges table is empty."""
    existing_count = db.query(College).count()
    if existing_count > 0:
        return 0

    inserted = 0
    for item in SAMPLE_COLLEGES:
        courses_data = item["courses"]
        college = College(
            name=item["name"],
            location=item["location"],
            country=item["country"],
            website=item["website"],
            description=item["description"],
            tuition_fee_usd=item["tuition_fee_usd"],
            tuition_notes=item["tuition_notes"],
            min_gre=item["min_gre"],
            min_toefl=item["min_toefl"],
            min_cgpa=item["min_cgpa"],
            min_university_rating=item["min_university_rating"],
            acceptance_rate=item["acceptance_rate"],
            data_source_label="Sample Dataset (Admin Editable)",
            is_verified=False,
        )
        for c in courses_data:
            college.courses.append(
                Course(
                    name=c["name"],
                    degree_level=c["degree_level"],
                    duration_months=c["duration_months"],
                    tuition_fee_usd=c["tuition_fee_usd"],
                )
            )
        db.add(college)
        inserted += 1

    db.commit()
    return inserted
