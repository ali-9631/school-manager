import fs from 'node:fs';

const TRAINEE_DATA_FILE_PATH = './data/trainees.json';
const COURSE_DATA_FILE_PATH = './data/courses.json';

function validateTraineeData(traineeData) {
  if (!Array.isArray(traineeData)) {
    return false;
  }

  return traineeData.every((trainee) => {
    return (
      trainee !== null &&
      typeof trainee === 'object' &&
      typeof trainee.firstName === 'string' &&
      trainee.firstName.trim() &&
      typeof trainee.lastName === 'string' &&
      trainee.lastName.trim() &&
      Number.isSafeInteger(trainee.id) &&
      trainee.id > 0
    );
  });
}

function validateCourseData(courseData) {
  if (!Array.isArray(courseData)) {
    return false;
  }

  return courseData.every((course) => {
    return (
      course !== null &&
      typeof course === 'object' &&
      typeof course.name === 'string' &&
      course.name.trim() &&
      validateDate(course.startDate) &&
      Number.isSafeInteger(course.id) &&
      course.id > 0 &&
      Array.isArray(course.participants) &&
      course.participants.every(
        (participantId) =>
          Number.isSafeInteger(participantId) && participantId > 0
      )
    );
  });
}

export function validateDate(date) {
  if (typeof date !== 'string') {
    return false;
  }

  const parsedDate = new Date(date);

  return (
    date.length === 10 &&
    date[4] === '-' &&
    date[7] === '-' &&
    !isNaN(parsedDate.getTime()) &&
    parsedDate.toISOString().slice(0, 10) === date
  );
}

export function loadTraineeData() {
  let traineeData;

  try {
    traineeData = JSON.parse(fs.readFileSync(TRAINEE_DATA_FILE_PATH, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') {
      throw new Error(`${TRAINEE_DATA_FILE_PATH} is missing`);
    }

    if (error.name === 'SyntaxError') {
      throw new Error('trainees.json contains invalid JSON');
    }

    throw new Error(`Loading trainee data failed: ${error.message}`);
  }

  if (!validateTraineeData(traineeData)) {
    throw new Error('Invalid data structure in trainees.json');
  }

  return traineeData;
}

export function saveTraineeData(traineeData) {
  if (!validateTraineeData(traineeData)) {
    throw new Error('Invalid trainee data structure');
  }

  try {
    fs.writeFileSync(
      TRAINEE_DATA_FILE_PATH,
      JSON.stringify(traineeData, null, 2)
    );
  } catch (error) {
    throw new Error(`Saving trainee data failed: ${error.message}`);
  }
}

export function loadCourseData() {
  let courseData;

  try {
    courseData = JSON.parse(fs.readFileSync(COURSE_DATA_FILE_PATH, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') {
      throw new Error(`${COURSE_DATA_FILE_PATH} is missing`);
    }

    if (error.name === 'SyntaxError') {
      throw new Error('courses.json contains invalid JSON');
    }

    throw new Error(`Loading course data failed: ${error.message}`);
  }

  if (!validateCourseData(courseData)) {
    throw new Error('Invalid course data structure');
  }

  return courseData;
}

export function saveCourseData(courseData) {
  if (!validateCourseData(courseData)) {
    throw new Error('Invalid course data structure');
  }

  try {
    fs.writeFileSync(
      COURSE_DATA_FILE_PATH,
      JSON.stringify(courseData, null, 2)
    );
  } catch (error) {
    throw new Error(`Saving course data failed: ${error.message}`);
  }
}
