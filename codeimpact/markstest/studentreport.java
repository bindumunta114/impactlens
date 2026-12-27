public class StudentReport {

    public void generateReport() {

        AverageMarks average = new AverageMark();

        double averageValue = average.averageMark();

        System.out.println("Average Marks: " + averageValue);
    }
}