export function parseJsonC(source: string): unknown {
    let output = '';
    let index = 0;
    let inString = false;
    let escaped = false;

    while (index < source.length) {
        const char = source[index];
        const next = source[index + 1];

        if (inString) {
            output += char;

            if (escaped) {
                escaped = false;
            } else if (char === '\\') {
                escaped = true;
            } else if (char === '"') {
                inString = false;
            }

            index++;
            continue;
        }

        if (char === '"') {
            inString = true;
            output += char;
            index++;
            continue;
        }

        if (char === '/' && next === '/') {
            // Skip single-line comments
            index += 2;
            while (index < source.length && source[index] !== '\n') {
                index++;
            }
            continue;
        }

        if (char === '/' && next === '*') {
            // Skip multi-line comments
            index+= 2;

            while (index < source.length && !(source[index] === '*' && source[index + 1] === '/')) {
                index++;
            }

            if (index >= source.length) {
                throw new Error('Unterminated multi-line comment');
            }

            index+=2;

            continue;
        }

        output += char;
        index++;
    }

    let stripped = '';
    inString = false;
    escaped = false;

    for (let i = 0; i < output.length; i++) {
        const char = output[i];

        if (inString) {
            stripped += char;

            if (escaped) {
                escaped = false;
            } else if (char === '\\') {
                escaped = true;
            } else if (char === '"') {
                inString = false;
            }

            continue;
        }

        if (char === '"') {
            inString = true;
            stripped += char;
            continue;
        }

        if (char === ',') {
            let lookahead = i + 1;

            while (lookahead < output.length && /\s/.test(output[lookahead])) {
                lookahead++;
            }

            if (output[lookahead] === '}' || output[lookahead] === ']') {
                continue;
            }
        }

        stripped += char;
    }

    return JSON.parse(stripped.replace(/^\uFEFF/, '').trim());
}