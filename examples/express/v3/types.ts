export type SvcResult<T = void> = {
    success: true;
    data?: T;
} | {
    success: false;
    error: Error;
};

export type Person = {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
    gender: string;
    ip_address: string;
    birth_date: string;
    country_code: string;
    credit_score: number;
    net_worth: number;
};
