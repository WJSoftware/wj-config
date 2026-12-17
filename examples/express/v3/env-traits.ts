const envTraits = Object.freeze({
    None: 0x0,
    SvgFlags: 0x1,
    PngFlags: 0x2
});

export type EnvTraits = (typeof envTraits)[keyof typeof envTraits];
export default envTraits;
