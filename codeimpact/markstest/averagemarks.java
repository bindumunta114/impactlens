public class AverageMarks {

    public double averageMark() {

        Marks marks = new Marks();

        int total = marks.totalMark(80, 75, 90);

        int numberOfSubjects = 3;

        return (double) total / numberOfSubjects;
    }
}