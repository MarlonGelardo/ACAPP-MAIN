using System.Text.RegularExpressions;
using dotnet8_acapp_api.DTOs.Outcoming;

namespace acapp_api.Services;

public static class SubjectScheduleConflictService
{
    private static readonly Regex DayPattern = new(
        @"\b(Monday|Mon|Tuesday|Tues|Tue|Wednesday|Wed|Thursday|Thurs|Thur|Thu|Friday|Fri|Saturday|Sat|Sunday|Sun)\b",
        RegexOptions.IgnoreCase | RegexOptions.Compiled);
    private static readonly Regex TimePattern = new(
        @"(?<hour>\d{1,2})(?::(?<minute>\d{2}))?\s*(?<period>AM|PM)?",
        RegexOptions.IgnoreCase | RegexOptions.Compiled);
    private static readonly IReadOnlyDictionary<string, int> DayIndexes = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase)
    {
        ["Monday"] = 0, ["Mon"] = 0,
        ["Tuesday"] = 1, ["Tue"] = 1, ["Tues"] = 1,
        ["Wednesday"] = 2, ["Wed"] = 2,
        ["Thursday"] = 3, ["Thu"] = 3, ["Thur"] = 3, ["Thurs"] = 3,
        ["Friday"] = 4, ["Fri"] = 4,
        ["Saturday"] = 5, ["Sat"] = 5,
        ["Sunday"] = 6, ["Sun"] = 6,
    };
    private static readonly string[] DayNames = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

    public static string? FindConflict(string schedule, string room, string subjectCode, IReadOnlyCollection<SubjectDto> approvedSubjects)
    {
        var proposed = Parse(schedule, room, subjectCode);
        if (proposed.Count == 0) return null;

        var existing = approvedSubjects
            .SelectMany(subject => Parse(subject.Schedule, subject.Room, subject.Code))
            .ToList();

        foreach (var proposedSession in proposed)
        {
            var conflict = existing.FirstOrDefault(session => Overlaps(proposedSession, session));
            if (conflict == null) continue;

            var suggestion = FindAlternative(proposedSession, proposed, existing);
            var conflictDescription = $"{DayNames[proposedSession.Day]} {FormatTime(proposedSession.Start)} - {FormatTime(proposedSession.End)} in {proposedSession.Room} is already booked by {conflict.SubjectCode}.";
            return suggestion == null
                ? $"{conflictDescription} Choose another day, time, or room."
                : $"{conflictDescription} Suggested available time: {DayNames[proposedSession.Day]} {FormatTime(suggestion.Start)} - {FormatTime(suggestion.End)} in {suggestion.Room}.";
        }

        return null;
    }

    private static List<Session> Parse(string schedule, string room, string subjectCode)
    {
        var scheduleValue = schedule ?? string.Empty;
        var roomValue = room ?? string.Empty;
        var dayMatches = DayPattern.Matches(scheduleValue).Cast<Match>().ToList();
        if (dayMatches.Count == 0) return [];

        var days = new List<int>();
        foreach (var match in dayMatches)
        {
            var day = DayIndexes[match.Value];
            if (!days.Contains(day)) days.Add(day);
            var next = dayMatches.FirstOrDefault(item => item.Index > match.Index);
            if (next == null) continue;

            var gap = scheduleValue[(match.Index + match.Length)..next.Index];
            if (!Regex.IsMatch(gap, @"^\s*(?:-|to)\s*$", RegexOptions.IgnoreCase)) continue;
            var nextDay = DayIndexes[next.Value];
            for (var cursor = day; cursor != nextDay;)
            {
                cursor = (cursor + 1) % DayNames.Length;
                if (!days.Contains(cursor)) days.Add(cursor);
            }
        }

        var roomParts = roomValue.Split('/', StringSplitOptions.TrimEntries | StringSplitOptions.RemoveEmptyEntries);
        var sessions = new List<Session>();
        for (var index = 0; index < days.Count; index++)
        {
            var match = dayMatches.FirstOrDefault(item => DayIndexes[item.Value] == days[index]);
            var next = match == null ? null : dayMatches.FirstOrDefault(item => item.Index > match.Index);
            var segment = match == null
                ? string.Empty
                : scheduleValue[(match.Index + match.Length)..(next?.Index ?? scheduleValue.Length)];
            if (!TryReadTimeRange(segment, out var start, out var finish))
            {
                var last = dayMatches[^1];
                var sharedTimes = scheduleValue[(last.Index + last.Length)..];
                if (!TryReadTimeRange(sharedTimes, out start, out finish)) continue;
            }

            var sessionRoom = roomParts.Length == days.Count ? roomParts[index] : roomValue.Trim();
            sessions.Add(new Session(days[index], start, finish, sessionRoom, subjectCode));
        }

        return sessions;
    }

    private static bool TryReadTimeRange(string value, out int start, out int end)
    {
        var matches = TimePattern.Matches(value ?? string.Empty).Cast<Match>().Take(2).ToArray();
        if (matches.Length < 2)
        {
            start = end = 0;
            return false;
        }

        var startPeriod = matches[0].Groups["period"].Value.ToUpperInvariant();
        var endPeriod = matches[1].Groups["period"].Value.ToUpperInvariant();
        if (startPeriod.Length == 0 && endPeriod.Length > 0) startPeriod = endPeriod;
        if (endPeriod.Length == 0 && startPeriod.Length > 0) endPeriod = startPeriod;
        start = ToMinutes(matches[0], startPeriod);
        end = ToMinutes(matches[1], endPeriod);
        if (end <= start && startPeriod.Length == 0 && endPeriod.Length == 0 && end + 12 * 60 <= 24 * 60)
            end += 12 * 60;
        return end > start;
    }

    private static int ToMinutes(Match match, string period)
    {
        var hour = int.Parse(match.Groups["hour"].Value);
        var minute = match.Groups["minute"].Success ? int.Parse(match.Groups["minute"].Value) : 0;
        if (period.Length > 0)
        {
            hour %= 12;
            if (period == "PM") hour += 12;
        }
        return hour * 60 + minute;
    }

    private static bool Overlaps(Session first, Session second) =>
        first.Day == second.Day
        && string.Equals(first.Room, second.Room, StringComparison.OrdinalIgnoreCase)
        && first.Start < second.End
        && second.Start < first.End;

    private static Session? FindAlternative(Session conflicted, IReadOnlyCollection<Session> proposed, IReadOnlyCollection<Session> existing)
    {
        var duration = conflicted.End - conflicted.Start;
        for (var offset = 30; offset <= 14 * 60; offset += 30)
        {
            foreach (var start in new[] { conflicted.Start + offset, conflicted.Start - offset })
            {
                if (start < 7 * 60 || start + duration > 21 * 60) continue;
                var candidate = conflicted with { Start = start, End = start + duration };
                if (existing.Any(session => Overlaps(candidate, session))) continue;
                if (proposed.Any(session => !ReferenceEquals(session, conflicted) && Overlaps(candidate, session))) continue;
                return candidate;
            }
        }
        return null;
    }

    private static string FormatTime(int value)
    {
        var hour = value / 60;
        var minute = value % 60;
        var period = hour >= 12 ? "PM" : "AM";
        hour %= 12;
        if (hour == 0) hour = 12;
        return $"{hour:00}:{minute:00} {period}";
    }

    private sealed record Session(int Day, int Start, int End, string Room, string SubjectCode = "this subject");
}
