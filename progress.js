// This is the only file you edit to update the page.
// Step status:    "done", "doing" or "todo"
// Feature status: "Completed", "In progress" or "Not started"

const PROGRESS = {
  updated: "28 December 2026",
  started: "September 2026",
  deadline: "2027-01-28T13:00:00+05:30",
  deadlineLabel: "Until slides are due",

  research: {
    problem: "Many homes now have solar panels. On sunny days with low electricity use, extra power flows back into the local grid. This can push the voltage too high and stress the power lines.",
    aim: "Design, build and test a machine learning system that predicts solar power and electricity use for the next day, then turns those predictions into warnings for the local power line.",
    gap: "Past studies often predict solar power, predict electricity use, or study the power grid separately. GridSync joins these steps for one small community and checks how reliable the final warnings are.",
    questions: [
      "How accurately can machine learning predict next-day solar power and electricity demand for a community?",
      "Does a dual-branch model predict better than simpler models?",
      "How reliably can next-day predictions identify problems on a low-voltage power line?"
    ],
    papers: [
      { name: "Markovics and Mayer (2022)", did: "Compared 24 models for next-day solar power.", missing: "Did not look at electricity demand or power line problems." },
      { name: "Rao et al. (2022)", did: "Predicted next-day electricity demand for community microgrids.", missing: "Did not turn predictions into power line warnings." },
      { name: "Shabbir et al. (2024)", did: "Combined solar prediction with batteries to reduce grid congestion.", missing: "Depends on batteries and does not test warnings on their own." },
      { name: "Torlakov and Takeva-Beberova (2026)", did: "Used national predictions to study risk on a test power line.", missing: "Did not use household data or score how correct the warnings are." }
    ]
  },

  stages: [
    {
      name: "Research",
      steps: [
        { name: "Choose the research topic", status: "done", what: "Early warnings for power lines in areas with many solar homes.", why: "More home solar can cause real problems for local power lines." },
        { name: "Review the literature", status: "done", what: "Study papers on solar prediction, demand prediction and grid problems.", why: "It shows what is already known." },
        { name: "Find the research gap", status: "done", what: "Find what earlier studies have not joined together or tested.", why: "It gives the project a reason to exist." },
        { name: "Write the questions, aim and objectives", status: "done", what: "Three research questions, one aim and five objectives.", why: "They decide what must be built and measured." },
        { name: "Choose the research method", status: "done", what: "Build the system, then test it with numbers on unseen days.", why: "A clear method makes the results fair." },
        { name: "Find a suitable dataset", status: "done", what: "Real solar and energy data from 25 homes in New York State.", why: "Real homes make the results more meaningful." },
        { name: "Get ethics signed off", status: "done", what: "Confirm that the data is used safely and responsibly.", why: "University research must follow ethics rules." },
        { name: "Complete the project proposal", status: "done", what: "Present the problem, gap, method and plan.", why: "It sets the direction for the whole project." },
        { name: "Compare with the closest paper", status: "done", what: "Study the 2026 paper by Torlakov and Takeva-Beberova.", why: "It shows clearly how this project is different." },
        { name: "Read two more related papers", status: "todo", what: "Check two studies on predicting voltage and power flow problems.", why: "It makes sure the research gap is still true." }
      ]
    },
    {
      name: "Plan",
      steps: [
        { name: "Choose the features to build", status: "done", what: "A list of what the system must, should and could do.", why: "It protects the most important parts if time runs short." },
        { name: "Check the energy data", status: "done", what: "Look at the dates, homes and missing values.", why: "Bad data gives bad predictions, so we check it first." },
        { name: "List stakeholders and use cases", status: "todo", what: "Show who is affected by the system and how they would use it.", why: "It proves the features come from real needs." },
        { name: "Draw the system design", status: "todo", what: "A diagram of how data moves from start to finish.", why: "It helps explain the whole project in one picture." }
      ]
    },
    {
      name: "Set up",
      steps: [
        { name: "Install Python and the tools", status: "done", what: "Put Python and the needed libraries in the project folder.", why: "The project always uses the same tool versions." },
        { name: "Run the first notebook", status: "done", what: "Run code box by box inside VS Code.", why: "It makes it easy to try things and see results." },
        { name: "Save the code on GitHub", status: "todo", what: "Keep every version of the code online.", why: "It is a backup and shows how the work grew." }
      ]
    },
    {
      name: "Prepare data",
      steps: [
        { name: "Open the energy data", status: "doing", what: "Load the file for 25 homes and read the dates correctly.", why: "Everything else is built on this table." },
        { name: "Draw the first chart", status: "todo", what: "Plot solar power and electricity use for one day.", why: "Seeing the data shows the problem we want to solve." },
        { name: "Clean the data", status: "todo", what: "Fix missing, negative and strange values.", why: "The model should not learn from mistakes." },
        { name: "Combine the 25 homes", status: "todo", what: "Add the homes together into one community.", why: "The power line feels the total, not one home." },
        { name: "Download the weather", status: "todo", what: "Get sunlight, cloud and temperature for the same place and dates.", why: "Weather decides how much power the panels make." },
        { name: "Match energy with weather", status: "todo", what: "Line up both tables so each time matches.", why: "One hour of error would teach the model the wrong thing." },
        { name: "Create useful inputs", status: "todo", what: "Add clues such as yesterday's value and the hour of day.", why: "Good clues make learning easier." },
        { name: "Split the data by time", status: "todo", what: "Train on May to August, tune on September, test on October.", why: "The model is tested on days it has never seen." }
      ]
    },
    {
      name: "Predict",
      steps: [
        { name: "Make a simple guess", status: "todo", what: "Say tomorrow will be the same as today.", why: "A smart model must beat this easy guess." },
        { name: "Train standard models", status: "todo", what: "Teach Linear and XGBoost models with past data.", why: "They are strong, fast models to compare against." },
        { name: "Build the dual-branch model", status: "todo", what: "One part learns from energy, the other from weather, then they join.", why: "This is the main model of the project." },
        { name: "Compare all the models", status: "todo", what: "Measure how far each prediction is from the truth.", why: "It gives fair evidence for which model is best." }
      ]
    },
    {
      name: "Warn",
      steps: [
        { name: "Build a virtual power line", status: "todo", what: "Create a small network with homes in pandapower.", why: "We can test problems safely on a computer." },
        { name: "Send predictions through it", status: "todo", what: "Calculate the voltage and power flow every 15 minutes.", why: "It turns a prediction into an effect on the line." },
        { name: "Create the warnings", status: "todo", what: "Flag power flowing backwards and voltage that is too high or low.", why: "This is what a user of the system needs." },
        { name: "Score the warnings", status: "todo", what: "Count correct warnings, missed problems and false alarms.", why: "A warning is only useful if it can be trusted." }
      ]
    },
    {
      name: "Show",
      steps: [
        { name: "Build the dashboard", status: "todo", what: "A simple screen with predictions and warnings.", why: "It makes the live demo easy to follow." },
        { name: "Record tests and results", status: "todo", what: "Write down what was tested, what failed and how it was fixed.", why: "It is evidence that the work is real." },
        { name: "Update the Gantt chart", status: "todo", what: "Compare the plan with what really happened.", why: "It shows the project is being managed." },
        { name: "Make the slides", status: "todo", what: "Tell the story using real results.", why: "They are easier to write once the prototype works." },
        { name: "Practise the demo and questions", status: "todo", what: "Rehearse the demo and explain the code aloud.", why: "The examiner checks that you understand your work." }
      ]
    }
  ],

  features: [
    { name: "Load and check energy data", status: "In progress" },
    { name: "Get and match weather data", status: "Not started" },
    { name: "Clean data and create inputs", status: "Not started" },
    { name: "Split data by time", status: "Not started" },
    { name: "Simple guess model", status: "Not started" },
    { name: "Linear and XGBoost models", status: "Not started" },
    { name: "Dual-branch model", status: "Not started" },
    { name: "Prediction scores", status: "Not started" },
    { name: "Community net load", status: "Not started" },
    { name: "Virtual power line", status: "Not started" },
    { name: "Power flow for each day", status: "Not started" },
    { name: "Problem detection", status: "Not started" },
    { name: "Day-ahead warning report", status: "Not started" },
    { name: "Warning scores", status: "Not started" },
    { name: "Dashboard", status: "Not started" }
  ],

  // Newest first.
  diary: [
    { date: "28 Dec 2026", text: "Installed Python and all the tools. Ran the first notebook in VS Code." },
    { date: "28 Dec 2026", text: "Found that the energy data clock is one hour behind New York time." },
    { date: "21 Dec 2026", text: "Agreed the feature list and checked the energy data: 25 homes, May to October 2019." },
    { date: "21 Dec 2026", text: "Compared the project with the closest paper, published in 2026." },
    { date: "By Dec 2026", text: "Finished the project proposal: literature review, research gap, questions, aim and method. Ethics signed off." },
    { date: "Sep 2026", text: "Started the project and began looking for a research topic." }
  ]
};
