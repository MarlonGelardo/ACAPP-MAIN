using System.ComponentModel.DataAnnotations;

namespace dotnet8_acapp_api.DTOs.Incoming;

public class SaveAssessmentGradesRequest
{
    [Range(1, int.MaxValue)]
    public int SubjectId { get; set; }

    [Required, StringLength(150)]
    public string AssessmentName { get; set; } = string.Empty;

    [Required, RegularExpression("^(1st|2nd)$")]
    public string Semester { get; set; } = "1st";

    [Range(typeof(decimal), "0.01", "9999999.99")]
    public decimal MaxScore { get; set; }

    public bool IsPublished { get; set; }

    [Required, MinLength(1)]
    public List<StudentGradeInput> Grades { get; set; } = [];
}

public class StudentGradeInput
{
    [Range(1, int.MaxValue)]
    public int StudentId { get; set; }

    [Range(typeof(decimal), "0", "9999999.99")]
    public decimal? Score { get; set; }
}
