const svgNamespace = "http://www.w3.org/2000/svg";

// const url = "http://localhost:3000";
// const url = "https://u-journal.vercel.app";

const graph = document.getElementById("graph");
const graphWrapper = document.getElementById("graph_wrapper");

const streakEmoji = {
    seed: "🌱",
    sapling: "🌿",
    tree: "🌳",
    forest: "🌲",
    planet: "⭐"
}


let dataset = [];

window.onload = () => {
    refreshUser();
    updateGraph();
    updateHabits();

    const habitsHolder = document.getElementById("habits_holder");

    const saveButton = document.getElementById("save");
    const addNewHabit = document.getElementById("add_new_habit");
    const cancel = document.getElementById("cancel_add");
    const addHabit = document.getElementById("add_habit");

    saveButton.addEventListener("click", (save) => {
        const habitProData = {
            habits: [],
            habitDayIndex: []
        };

        updateDataSet();
        updateGraph();
        dataset = [];

        const savedHabits = JSON.parse(window.localStorage.getItem("habits")).habits;
        [...savedHabits].forEach(habit => {
            const habitChecked = document.querySelectorAll(`input[type=checkbox][data-habit-id="${habit._id}"]:checked`);
            if (habitChecked.length > 0) {
                habitProData.habits.push(habit._id);
                const habitIdIndex = [];
                [...habitChecked].forEach(habitEl => {
                    habitIdIndex.push(habitEl.getAttribute("data-day"));
                })

                habitProData.habitDayIndex.push(habitIdIndex);
            }
        });

        sendChecks(habitProData);
    });

    addNewHabit.addEventListener("click", addHabit => {
        document.getElementById("habit_name_window").classList.replace("close", "open");
    });

    cancel.addEventListener("click", cancel => {
        document.getElementById("habit_name_window").classList.replace("open", "close");
    });

    const journalHolder = document.getElementById("journal_holder");
    for (let i = 1; i <= 30; i++) {
        const dayUl = document.createElement("ul");
        const dayHolder = document.createElement("li");

        dayHolder.innerText = i;

        dayUl.id = `day_${i}`;
        dayUl.appendChild(dayHolder);

        journalHolder.appendChild(dayUl);
    }

    const habitHeading = document.createElement("li");
    const habitsHeadingHolder = document.getElementById("habits_names");

    habitHeading.innerText = "Habit Name";
    habitHeading.style = "    width: calc(100% - 1rem);display: flex;justify-content: center;"
    habitsHeadingHolder.appendChild(habitHeading);

    addHabit.addEventListener("click", add => {
        const habitName = document.getElementById("habit_name").value;
        createHabit(habitName);
    });

    const slideButton = document.getElementById("slide_open");
    slideButton.addEventListener("click", click => {
        document.getElementById("habits_names").classList.toggle("close");
        slideButton.getElementsByTagName("i")[0].classList.toggle("fa-chevron-right")
    });
}

function updateDataSet() {
    const daysData = document.getElementById("journal_holder").getElementsByTagName("ul");
    [...daysData].forEach((data, i) => {
        const totalHabits = data.children.length - 1;
        const doneHabits = data.querySelectorAll("input[type=checkbox]:checked");
        const growthPercent = (doneHabits.length * 100) / totalHabits;

        dataset.push(growthPercent);
    })
}

async function sendChecks(habitsData) {
    const res = await fetch(`/api/store_journal`, {
        method: "POST",
        mode: "cors",
        body: new Blob([JSON.stringify(habitsData)], {
            type: "application/json"
        })
    });

    const resJson = await res.json();
}

async function updateHabits() {
    const res = await fetch(`/api/get_habits?uid=${JSON.parse(window.localStorage.getItem("user"))._id}`, {
        method: "GET",
        mode: "cors"
    });

    const habits = await res.json();
    if ([...habits.habits].length >= 0) {
        [...habits.habits].forEach(habit => {
            addHabitToPage({ habit: habit });
        })
    }

    window.localStorage.setItem("habits", JSON.stringify(habits));
}

function updateGraph() {
    graph.setAttribute("d", "M 30 30");
    [...dataset].forEach((res, i) => {
        const x = ((i + 1) * 30) + 30;
        const y = (res * 3) + 30;

        graph.setAttribute("d", graph.getAttribute("d") + ` L ${x} ${y}`);
    });
}

function refreshUser() {
    const user = JSON.parse(window.localStorage.getItem("user"));
    const avatar = document.getElementById("avatar");
    avatar.src = user.avatarURL;
}

async function createHabit(habit) {
    const user = JSON.parse(window.localStorage.getItem("user"));
    await fetch("/api/create_habit", {
        method: "POST",
        mode: "cors",
        body: new Blob([JSON.stringify({
            title: habit,
            user: user
        })], {
            type: "application/json"
        })
    }).then(async res => {
        return await res.json();
    }).then(async resJson => {
        const habit = await resJson.habit;
        const savedHabits = JSON.parse(window.localStorage.getItem("habits"));
        savedHabits.habits.push(habit);
        window.localStorage.setItem("habits", JSON.stringify(savedHabits));

        addHabitToPage({ habit: habit });
    })
}

function addHabitToPage(habitDetails) {
    const journalHolder = document.getElementById("journal_holder");

    const habit = document.createElement("li");
    const habitsNamesHolder = document.getElementById("habits_names");

    const habitId = habitDetails.habit._id;
    const habitProgress = habitDetails.habit.progress;
    const { currentStreak, longestStreak } = calculateStreak(habitProgress);

    const streakHolder = document.createElement("span");
    const habitTitle = document.createElement("span");

    streakHolder.innerText = "🔥" + currentStreak;
    streakHolder.classList.add("streak")
    habit.id = habitId;
    habitTitle.innerText = habitDetails.habit.title;
    habit.append(...[streakHolder, habitTitle]);
    habitsNamesHolder.appendChild(habit);

    for (let i = 1; i <= 30; i++) {
        const dayUl = document.getElementById("day_" + i);
        const checkBoxHolder = document.createElement("li");
        const checkBox = document.createElement("input");
        checkBox.type = "checkbox";
        checkBox.setAttribute("data-habit-id", habitId);
        checkBox.setAttribute("data-day", i);
        checkBox.id = habitId + i;
        checkBox.name = habitId + i;
        checkBox.setAttribute("vanb", "true");
        checkBox.setAttribute("variant", "checkbox");
        checkBoxHolder.appendChild(checkBox);

        const labelCB = document.createElement("label");
        labelCB.setAttribute("for", habitId + i)
        checkBoxHolder.appendChild(labelCB)

        dayUl.appendChild(checkBoxHolder);
        journalHolder.appendChild(dayUl);
    }

    [...habitProgress].forEach(index => {
        const dayCheckbox = document.querySelector(`input[data-habit-id="${habitId}"][data-day="${index}"]`);
        dayCheckbox.click();
    });

    updateDataSet();
    updateGraph();
    dataset = [];

    document.getElementById("habit_name_window").classList.replace("open", "close");
}

function calculateStreak(progress) {
    let currentStreak = 1;
    let longestStreak = 1;
    const days = [...progress].sort((a, b) => parseInt(a) - b);

    for (let i = 1; i < days.length; i++) {
        if (days[i] === days[i - 1] + 1) {
            currentStreak++;
        } else {
            longestStreak = Math.max(longestStreak, currentStreak);
            currentStreak = 1;
        }
    }

    longestStreak = Math.max(longestStreak, currentStreak);

    return { currentStreak, longestStreak };
}