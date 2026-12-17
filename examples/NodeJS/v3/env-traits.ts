const envTraits = Object.freeze({
    None: 0x0,
    Amiga: 0x1,
    Apple: 0x2
});

export type EnvTraits = (typeof envTraits)[keyof typeof envTraits];
export default envTraits;
