// An error with a message that is safe to show to the user.
class AppError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export default AppError;
