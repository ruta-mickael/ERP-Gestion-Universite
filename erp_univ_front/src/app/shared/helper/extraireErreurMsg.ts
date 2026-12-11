
export const extraireErreurMsg = (err: any, messageParDefaut: string)=>{
    return err?.error?.message ?? messageParDefaut;
}