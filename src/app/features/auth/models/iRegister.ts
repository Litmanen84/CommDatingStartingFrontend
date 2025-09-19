export interface IRegister {
    username: string;
    email: string;
    password: string;
    birthDate: Date; 
    communismLevel: number;
    communismType?: string;
}