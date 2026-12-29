import {
  saveTraineeData,
  loadTraineeData,
  loadCourseData,
  saveCourseData,
} from './storage.js';

function addTrainee(firstName, lastName) {
  if (
    typeof firstName !== 'string' ||
    !firstName.trim() ||
    typeof lastName !== 'string' ||
    !lastName.trim()
  ) {
    console.error('ERROR: Must provide valid first and last name');
    return;
  }

  const trainees = loadTraineeData();

  const match = trainees.some(
    (existingTrainee) =>
      existingTrainee.firstName.trim().toLowerCase() ===
        firstName.trim().toLowerCase() &&
      existingTrainee.lastName.trim().toLowerCase() ===
        lastName.trim().toLowerCase()
  );

  if (match) {
    console.error(`ERROR: Trainee already exists`);
    return;
  }

  let id;

  do {
    id = Math.floor(Math.random() * 100000);
  } while (trainees.some((trainee) => trainee.id === id));

  const newTrainee = {
    id: id,
    firstName: firstName.trim(),
    lastName: lastName.trim(),
  };

  trainees.push(newTrainee);

  saveTraineeData(trainees);

  console.log(
    `CREATED: ${newTrainee.id} ${newTrainee.firstName} ${newTrainee.lastName}`
  );
}

function updateTrainee(id, firstName, lastName) {
  if (
    typeof id !== 'number' ||
    typeof firstName !== 'string' ||
    !firstName.trim() ||
    typeof lastName !== 'string' ||
    !lastName.trim()
  ) {
    console.error('ERROR: Must provide valid ID, first and last name');
    return;
  }

  const trainees = loadTraineeData();

  const match = trainees.find((trainee) => trainee.id === id);

  if (!match) {
    console.error(`ERROR: Trainee with ID ${id} does not exist`);
    return;
  }

  const duplicate = trainees.some(
    (trainee) =>
      trainee.id !== id &&
      trainee.firstName.trim().toLowerCase() ===
        firstName.trim().toLowerCase() &&
      trainee.lastName.trim().toLowerCase() === lastName.trim().toLowerCase()
  );

  if (duplicate) {
    console.error('ERROR: Another trainee already has this name');
    return;
  }

  const updatedTrainees = trainees.map((trainee) => {
    if (trainee.id === id) {
      return {
        ...trainee,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
      };
    }
    return trainee;
  });

  saveTraineeData(updatedTrainees);

  console.log(`UPDATED: ${id} ${firstName.trim()} ${lastName.trim()}`);
}

export function deleteTrainee(id) {
  if (typeof id !== 'number') {
    console.error('ERROR: Must provide a valid ID');
    return;
  }

  const trainees = loadTraineeData();

  const match = trainees.find((trainee) => trainee.id === id);

  if (!match) {
    console.error(`ERROR: Trainee with ID ${id} does not exist`);
    return;
  }

  const updatedTrainees = trainees.filter((trainee) => trainee.id !== id);

  const courses = loadCourseData();

  const updatedCourses = courses.map((course) => ({
    ...course,
    participants: course.participants.filter(
      (participantId) => participantId !== id
    ),
  }));

  saveTraineeData(updatedTrainees);
  saveCourseData(updatedCourses);

  console.log(
    `DELETED: ${match.id} ${match.firstName.trim()} ${match.lastName.trim()}`
  );
}

function fetchTrainee(id) {
  if (typeof id !== 'number') {
    console.error('ERROR: Must provide a valid ID');
    return;
  }

  const trainees = loadTraineeData();
  const courses = loadCourseData();

  const match = trainees.find((trainee) => trainee.id === id);

  if (!match) {
    console.error(`ERROR: Trainee with ID ${id} does not exist`);
    return;
  }

  console.log(`${match.id} ${match.firstName} ${match.lastName}`);

  const traineeCourses = courses.filter((course) =>
    course.participants.includes(id)
  );

  const courseNames = traineeCourses.map((course) => course.name.trim());

  console.log(
    `Courses: ${courseNames.length ? courseNames.join(', ') : 'None'}`
  );

  return match;
}

function fetchAllTrainees() {
  const trainees = loadTraineeData();

  if (trainees.length === 0) {
    console.log('No trainees found');
    return;
  }

  const sorted = [...trainees].sort(
    (a, b) =>
      a.lastName.localeCompare(b.lastName) ||
      a.firstName.localeCompare(b.firstName)
  );

  console.log('ALL TRAINEES:');

  sorted.forEach((trainee) => {
    console.log(
      `${trainee.id} ${trainee.firstName.trim()} ${trainee.lastName.trim()}`
    );
  });

  console.log(`\nTotal: ${trainees.length}`);

  return sorted;
}

function searchTrainees(query) {
  if (typeof query !== 'string' || !query.trim()) {
    console.error('ERROR: Must provide a query');
    return;
  }

  const trainees = loadTraineeData();

  const normalizedQuery = query.trim().toLowerCase();

  const results = trainees.filter(
    (trainee) =>
      trainee.firstName.toLowerCase().includes(normalizedQuery) ||
      trainee.lastName.toLowerCase().includes(normalizedQuery)
  );

  console.log('Results:');

  results.forEach((trainee) => {
    console.log(
      `${trainee.id} ${trainee.firstName.trim()} ${trainee.lastName.trim()}`
    );
  });

  console.log(`\nTotal: ${results.length}`);

  return results;
}

export function handleTraineeCommand(subcommand, ...args) {
  switch (subcommand) {
    case 'ADD':
      addTrainee(args[0], args[1]);
      break;

    case 'UPDATE':
      updateTrainee(args[0], args[1], args[2]);
      break;

    case 'DELETE':
      deleteTrainee(args[0]);
      break;

    case 'GET':
      fetchTrainee(args[0]);
      break;

    case 'GETALL':
      fetchAllTrainees();
      break;

    case 'SEARCH':
      searchTrainees(args[0]);
      break;

    default:
      console.error(`ERROR: Unknown trainee command: ${subcommand}`);
  }
}
