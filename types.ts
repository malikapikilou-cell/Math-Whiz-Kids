
export enum Difficulty {
  Easy = 'Easy',
  Medium = 'Medium',
  Hard = 'Hard',
}

export enum Topic {
  Addition = 'Addition',
  Subtraction = 'Subtraction',
  Multiplication = 'Multiplication',
  Division = 'Division',
}

export interface MathProblem {
  problem: string;
  answer: number;
}

export interface Feedback {
  message: string;
  type: 'correct' | 'incorrect' | 'info';
}
