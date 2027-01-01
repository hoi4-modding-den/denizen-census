export const categoricalColorCount = 12;

function categoryHash(label: string) {
    let hash = 0;

    for (const char of label.trim().toLowerCase()) {
        hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
    }

    return hash;
}

export function categoryColorIndices(labels: string[], paletteSize: number) {
    if (paletteSize <= 0) return labels.map(() => 0);

    let previousIndex = -1;

    return labels.map((label) => {
        let index = categoryHash(label) % paletteSize;
        if (paletteSize > 1 && index === previousIndex) {
            index = (index + 1) % paletteSize;
        }
        previousIndex = index;
        return index;
    });
}