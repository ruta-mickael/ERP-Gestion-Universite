export const extraireErreurMsg = (err: any, messageParDefaut: string): string => {
  const corps = err?.error;
  if (!corps) return messageParDefaut;

  // ProblemDetails renvoyé par le GlobalExceptionHandler (title / detail / instance)
  if (typeof corps.detail === 'string' && corps.detail.trim()) {
    return corps.detail;
  }

  // Réponses ponctuelles du type { message: "..." }
  if (typeof corps.message === 'string' && corps.message.trim()) {
    return corps.message;
  }

  // ValidationProblemDetails d'ASP.NET : { errors: { champ: ["message"] } }
  if (corps.errors && typeof corps.errors === 'object') {
    const messages: unknown[] = Object.values(corps.errors).flat();
    const premier = messages.find(
      (message): message is string => typeof message === 'string' && message.trim().length > 0,
    );
    if (premier) return premier;
  }

  return messageParDefaut;
};
