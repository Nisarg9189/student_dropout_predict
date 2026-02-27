import numpy as np
import pandas as pd
import joblib
import os

from pymongo import MongoClient

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
model_path = os.path.join(BASE_DIR, "dropout_risk_model.pkl")

saved = joblib.load(model_path)
# -----------------------------------------
# Load model
# -----------------------------------------
model = saved["model"]
threshold = saved["threshold"]
feature_order = saved["feature_order"]
# print(saved["feature_order"])
MONGO_URI = "mongodb://localhost:27017/eduguard"
client = MongoClient(MONGO_URI)
db = client["eduguard"]
students_collection = db["students"]
# -----------------------------------------
# def calculate_stats(values):
#     values = np.array(values)
#     mean_val = np.mean(values)
#     std_val = np.std(values)
#     trend_val = values[-1] - values[0]
#     return mean_val, std_val, trend_val

# -----------------------------------------
def predict_student(student):

    gender = student.get("gender", "male")

    if gender is None:
        gender = "male"

    gender = str(gender).lower()

    gender_male = 1 if gender == "male" else 0
    gender_other = 1 if gender == "other" else 0

    df = pd.DataFrame([{
        "age": student["age"],
        "gpa_current": student["gpa_current"],
        "gpa_history": student["gpa_history"],
        "attendance_rate": student["attendance_rate"] / 100.0,
        "enrollment_gap_months": student["enrollment_gap_months"],
        "credits_completed": student["credits_completed"],
        "academic_warning_count": student["academic_warning_count"],
        "advisor_meeting_count": student["advisor_meeting_count"],
        "dropout_duration": student["dropout_duration"],
        "gender_Male": gender_male,
        "gender_Other": gender_other,
        "gpa_mean": student["gpa_mean"],
        "gpa_std": student["gpa_std"],
        "gpa_trend": student["gpa_trend"],
        "attendance_mean": student["attendance_mean"],
        "attendance_std": student["attendance_std"],
        "attendance_trend": student["attendance_trend"]
    }])

    df = df[feature_order]

    prob = model.predict_proba(df)[0][1]
    risk = 1 if prob > threshold else 0

    return float(prob), risk

def main():
    print("===================================")
    print("Student Dropout Prediction Tool")
    print("===================================")

    try:
        # -------- Basic Inputs --------
        # age = int(input("Enter Age: "))
        # gpa_current = float(input("Enter Current GPA: "))
        # gpa_history = float(input("Enter Historical GPA: "))
        # attendance_rate = float(input("Enter Overall Attendance Rate: "))
        # enrollment_gap = int(input("Enter Enrollment Gap (months): "))
        # credits = int(input("Enter Credits Completed: "))
        # warnings = int(input("Enter Academic Warning Count: "))
        # advisor_meetings = int(input("Enter Advisor Meeting Count: "))
        # dropout_duration = int(input("Enter Dropout Duration: "))

        # gender = input("Enter Gender (Male/Female/Other): ").strip().lower()

        # # -------- Semester Inputs --------
        # gpa_list = list(map(float, input("Enter GPA per semester: ").split(",")))
        # attendance_list = list(map(float, input("Enter Attendance per semester: ").split(",")))

        # # -------- Calculate Stats --------
        # gpa_mean, gpa_std, gpa_trend = calculate_stats(gpa_list)
        # att_mean, att_std, att_trend = calculate_stats(attendance_list)

        # # -------- Gender Encoding --------
        # gender_male = 1 if gender == "male" else 0
        # gender_other = 1 if gender == "other" else 0

        # -------- Create DataFrame --------
        # new_student = pd.DataFrame([{
        #     "age": age,
        #     "gpa_current": gpa_current,
        #     "gpa_history": gpa_history,
        #     "attendance_rate": attendance_rate,
        #     "enrollment_gap_months": enrollment_gap,
        #     "credits_completed": credits,
        #     "academic_warning_count": warnings,
        #     "advisor_meeting_count": advisor_meetings,
        #     "dropout_duration": dropout_duration,
        #     "gender_Male": gender_male,
        #     "gender_Other": gender_other,
        #     "gpa_mean": gpa_mean,
        #     "gpa_std": gpa_std,
        #     "gpa_trend": gpa_trend,
        #     "attendance_mean": att_mean,
        #     "attendance_std": att_std,
        #     "attendance_trend": att_trend
        # }])

        # -------- Ensure Correct Feature Order --------
        # new_student = new_student[feature_order]

        # -------- Prediction --------
        # prob = model.predict_proba(new_student)[0][1]
        # prediction = 1 if prob > threshold else 0

        # print("\n===================================")
        # print(f"Dropout Probability: {prob*100:.2f}%")

        # if prediction == 1:
        #     print("⚠ Student is at Risk of Dropout")
        # else:
        #     print("✅ Student is Safe")

        # print("===================================")
        
        students = list(students_collection.find())
        print(f"Total students in database: {len(students)}")
        
        for student in students:
            prob, risk = predict_student(student)

            percent = prob * 100

        # 🔥 Risk Level Logic
            if percent >= 80:
                risk_level = 2   # High
            elif percent >= 30 and percent < 80:
                risk_level = 1   # Medium
            else:
                risk_level = 0   # Low

        # Print
            print(
                f"Student ID: {student['_id']} "
                f"- Probability: {percent:.2f}% "
                f"- Risk Level: {risk_level}"
            )
            # Update DB
            students_collection.update_one(
                {"_id": student["_id"]},
                {"$set": {
                    # "dropout_probability": percent,
                    "dropout": risk_level
                }}
            )


    except Exception as e:
        print("\nError:", e)

if __name__ == "__main__":
    main()