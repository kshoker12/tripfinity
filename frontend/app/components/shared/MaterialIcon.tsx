export type MaterialIconProps = {
    id: string;
    fill?: boolean;
    weight?: 100 | 200 | 300 | 400 | 500 | 600 | 700;
    grade?: "lowEmphasis" | "default" | "highEmphasis";
    opticalSize?: 20 | 24 | 40 | 48;
    extraStyles?: string;
};

export default function MaterialIcon({ id, fill, weight, grade, opticalSize, extraStyles }: MaterialIconProps) {
    const gradePoints = {
        default: 0,
        lowEmphasis: -25,
        highEmphasis: 200,
    };
    return (
        <span className={`material-icons ${extraStyles ?? ''}`} style={{
            fontVariationSettings: `'FILL' ${fill ? 1 : 0},
                'wght' ${weight ?? 400},
                'GRAD' ${gradePoints[grade ?? "default"]},
                'opsz' ${opticalSize ?? 24}`
        }}>
            {id}
        </span>
    );
}