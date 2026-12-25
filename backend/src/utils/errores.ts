/** Error con código HTTP cuyo mensaje sí puede mostrarse al usuario. */
export class ErrorHttp extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
  }
}
