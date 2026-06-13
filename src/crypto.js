let subtleCrypto;
try {
    subtleCrypto = window.crypto.subtle;
} catch {
    const crypto = await import("node:crypto");
    subtleCrypto = crypto.webcrypto.subtle;
}

export const ivs = [
    (new TextEncoder()).encode("113530734085"),
    (new TextEncoder()).encode("113530734086"),
];

export async function deriveKey(password) {
    const keyMaterial = await subtleCrypto.importKey(
        "raw",
        (new TextEncoder()).encode(password),
        {name: "PBKDF2"},
        false,
        ["deriveBits", "deriveKey"],
    );
    const key = await subtleCrypto.deriveKey(
        {
            "name": "PBKDF2",
            salt: (new TextEncoder()).encode(
                "73129768735130721548689054215823158202685197305"
            ),
            "iterations": 1000,
            "hash": "SHA-1"
        },
        keyMaterial,
        { "name": "AES-GCM", "length": 256},
        true,
        [ "encrypt", "decrypt" ],
    );
    return key;
}

function buf2hex(buffer) {
    return [...new Uint8Array(buffer)]
        .map(x => x.toString(16).padStart(2, '0'))
        .join('');
}
function hex2buf(hex) {
    const uints = hex.match(/.{2}/g).map(hexcode => parseInt(hexcode, 16));
    return (new Uint8Array(uints)).buffer;
}


export async function encrypt(plaintext, key, iv) {
    const plainbuffer = (new TextEncoder()).encode(plaintext);
    const cipherbuffer = await subtleCrypto.encrypt(
        {
            name: "AES-GCM",
            iv: iv,
        },
        key,
        plainbuffer,
    );
    return buf2hex(cipherbuffer);
}

export async function decrypt(ciphertext, key, iv) {
    const cipherbuffer = hex2buf(ciphertext);
    const plainbuffer = await subtleCrypto.decrypt(
        {
            name: "AES-GCM",
            iv: iv,
        },
        key,
        cipherbuffer,
    );
    return (new TextDecoder()).decode(plainbuffer);
}
