class AppError extends Error {
  statusCode!: number;
  statusType!: string;

  constructor() {
    super();
  }

  create(message: string, statusCode: number, statusType: string) {
    this.message = message;
    this.statusCode = statusCode;
    this.statusType = statusType;

    return this;
  }
}

export default new AppError();