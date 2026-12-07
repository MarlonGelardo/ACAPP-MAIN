namespace dotnet8_acapp_api.DTOs.Incoming;

public class SubjectGradeSubmissionRequest
{
    public int SubjectId { get; set; }
    public string Semester { get; set; } = "1st";
    public string GradePeriod { get; set; } = "Midterm";
    public List<StudentSubjectGradeInput> Grades { get; set; } = new();
}

public class StudentSubjectGradeInput
{
    public int StudentId { get; set; }
    public decimal CollegeGrade { get; set; }
}
