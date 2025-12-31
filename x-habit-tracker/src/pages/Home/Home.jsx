import { useEffect, useState } from "react";
import Card from "../../components/Card/Card";
import styles from "./Home.module.css";
import HabitsList from "../../components/habitsList/habitsList";
import HabitForm from "../../components/Forms/HabitForm/HabitForm";
import Modal from "../../components/Modal/Modal";
import PieChart from "../../components/PieChart/PieChart";
import BarChart from "../../components/BarChart/BarChart";

export default function Home() {
  const [habitList, setHabitList] = useState([]);
  const [isOpenHabit, setIsOpenHabit] = useState(false);

  /* ---------- LOAD FROM LOCAL STORAGE ---------- */
  useEffect(() => {
    const storedHabits = localStorage.getItem("habits");

    if (storedHabits) {
      try {
        setHabitList(JSON.parse(storedHabits));
      } catch {
        localStorage.removeItem("habits");
        setHabitList([]);
      }
    }
  }, []);

  /* ---------- SAVE TO LOCAL STORAGE ---------- */
  useEffect(() => {
    if (habitList.length > 0) {
      localStorage.setItem("habits", JSON.stringify(habitList));
    }
  }, [habitList]);

  /* ---------- DATE CHECK ---------- */
  function isWithinThisWeek(startDateString, checkDateString) {
    const startDate = new Date(startDateString);
    const checkDate = new Date(checkDateString);

    const pastDate = new Date(startDate);
    pastDate.setDate(startDate.getDate() - 7);

    return checkDate >= pastDate && checkDate <= startDate;
  }

  /* ---------- WEEKLY COUNTS ---------- */
  const getTotalCountsWeekly = () => {
    let reading = 0, exercise = 0, meditation = 0;

    habitList.forEach(habit => {
      const today = new Date();
      if (isWithinThisWeek(today, habit.date)) {
        if (habit.selectedOptions.reading) reading++;
        if (habit.selectedOptions.exercise) exercise++;
        if (habit.selectedOptions.meditation) meditation++;
      }
    });

    return { reading, exercise, meditation };
  };

  /* ---------- OVERALL COUNTS ---------- */
  const getTotalCountsOverall = () => {
    let reading = 0, exercise = 0, meditation = 0;

    habitList.forEach(habit => {
      if (habit.selectedOptions.reading) reading++;
      if (habit.selectedOptions.exercise) exercise++;
      if (habit.selectedOptions.meditation) meditation++;
    });

    return { reading, exercise, meditation };
  };

  const weekly = getTotalCountsWeekly();
  const overall = getTotalCountsOverall();

  const barChartData = [
    { name: "Reading", value: weekly.reading },
    { name: "Exercise", value: weekly.exercise },
    { name: "Meditation", value: weekly.meditation },
  ];

  const pieChartData = [
    { name: "Reading", value: overall.reading },
    { name: "Exercise", value: overall.exercise },
    { name: "Meditation", value: overall.meditation },
  ];

  return (
    <div className={styles.container}>
      <h1>Habit Tracker</h1>

      <div className={styles.cardsWrapper}>
        <Card
          title="Update Today's Progress"
          buttonText="+ Add data"
          setIsOpenHabit={setIsOpenHabit}
        />

        <div className={styles.chartCard}>
          <h2 className={styles.chartTitle}>Average Completions</h2>
          <PieChart data={pieChartData} />
        </div>

        <div className={styles.chartCard}>
          <h2 className={styles.chartTitle}>Top Habits (Last Week)</h2>
          <BarChart data={barChartData} />
        </div>
      </div>

      <div className={styles.transactionsWrapper}>
        <HabitsList
          habitList={habitList}
          setHabitList={setHabitList}
          title="Recent Habit Completions"
        />
      </div>

      <Modal isOpen={isOpenHabit} setIsOpen={setIsOpenHabit}>
        <HabitForm
          setIsOpen={setIsOpenHabit}
          habitList={habitList}
          setHabitList={setHabitList}
        />
      </Modal>
    </div>
  );
}
