# crypto — sources

All spoken claims trace here. Numbers/years as read aloud: 25, 1918,
"ten to the twentieth", 1977, 128, 256.

## Definition
- "Cryptography hides a message so only the right person can read it."
  - Plain-language definition of symmetric hiding: plaintext → ciphertext,
    readable only with the key. NIST FIPS 197 ("Encryption converts data to
    an unintelligible form called ciphertext").
  - "The word is Greek for hidden writing."
    - Cysoro, "History of Cryptography From Caesar to Post-Quantum Standards"
      (2026): "The term itself comes from the Greek word for 'hidden writing.'"
    - MIT Press Reader, *A History of Cryptography From the Spartans to the
      FBI* (2025): "The term itself comes from the Greek word for 'hidden
      writing'."

## Scytale (Sparta)
- "The Spartans wrapped a leather strip around a rod called a scytale."
  - IBM, "The History of Cryptography" (2024): "650 BC: Ancient Spartans used
    an early transposition cipher… writing a message on a piece of leather
    wrapped around a hexagonal staff of wood known as a scytale."
  - MIT Press Reader: "According to Plutarch, they used a tool called a
    scytale… a strip of leather or parchment was wound… To read the message,
    the recipient would need a scytale of the same shape."
- "The rod's size was the key."
  - IBM: "the specific size of the scytale can be thought of as a private
    key." Entrust: "The system depended on using the correct diameter for
    decoding."

## Caesar cipher
- "Julius Caesar shifted every letter three places — A became D."
  - Britannica, "History of cryptology": "Julius Caesar employed a shift of
    three positions so that plaintext A was encrypted as D."
  - MIT Press Reader (Suetonius, *Life of Julius Caesar*): "replaced each
    letter with the one three places further along the alphabet."
- "But there are only 25 shifts to try."
  - Mctaba Labs: "Its weakness is the size of the key: there are only as many
    possible shifts as letters in the alphabet, so anyone can try them all
    with pencil and paper." (25 non-zero shifts of a 26-letter alphabet.)

## Enigma
- "In 1918, Arthur Scherbius patented Enigma: spinning rotors."
  - IBM: "1918: In the aftermath of war, German cryptologist Arthur Scherbius
    developed the Enigma Machine." Princeton Ciphers ch. 11.9: "In 1918 the
    German inventor Arthur Scherbius filed a patent for a mechanical encryption
    machine that became known as the Enigma machine."
  - "spinning rotors": massimomarini: "an electromechanical machine with a
    keyboard, rotors and a plugboard. With each keystroke the rotors advanced."
- "around ten to the twentieth settings."
  - massimomarini: "around 10^20 possible initial settings." (Enigma: 3 of 5
    rotor choices × 26^3 rotor positions × 1.5×10^14 plugboard settings
    ≈ 1.59×10^20.)
- "Polish mathematicians cracked it first."
  - Cysoro: "Polish codebreakers first broke Enigma in the 1930s…"
  - Encryption Codex: "1939: With war approaching, the Polish Cipher Bureau
    briefs British and French codebreakers… and hands over its Enigma results."
  - (Marian Rejewski, Polish Cipher Bureau, 1932.)
- "Bletchley Park's bombes broke it through World War Two."
  - Encryption Codex: "1940: Electromechanical bombes designed by Alan Turing
    and Gordon Welchman come into use, and Enigma traffic is broken routinely
    for the rest of the war." Britannica: breaking "credited with shortening
    the war by at least two years."

## RSA
- "Then in 1977, RSA used two keys."
  - IBM: "1977: Ron Rivest, Adi Shamir and Leonard Adleman introduce the RSA
    public key cryptosystem." Cysoro: "In 1977, Ron Rivest, Adi Shamir and
    Leonard Adleman introduced RSA. RSA uses a public key to encrypt and a
    private key to decrypt, based on the difficulty of factoring a product of
    two large primes."
  - Mctaba: "February 1978: Rivest, Shamir and Adleman publish RSA" (designed
    1977, published 1978).
- "Anyone can lock a message with your public key, but only your private key
  opens it."
  - Cysoro / massimomarini: "Anyone can use the public key to encrypt a
    message for its owner. Only the owner knows the private key for
    decryption."

## AES
- "Today AES encrypts in 128-bit blocks, with keys up to 256 bits."
  - NIST FIPS 197 (26 Nov 2001): "The AES algorithm is a symmetric block
    cipher… Three members of the Rijndael family are specified: AES-128,
    AES-192, and AES-256. Each of them transforms data in blocks of 128 bits."
  - NIST CSRC: "In 2000, NIST announced the selection of the Rijndael block
    cipher family as the winner of the Advanced Encryption Standard
    competition."

## Everyday use
- "Every time you shop online, it runs quietly underneath."
  - HTTPS/TLS uses AES for symmetric encryption of data (NIST FIPS 197 "can
    encrypt and decrypt information… to protect electronic data"); public-key
    (RSA/ECDSA) key exchange sets up the session. Padlock in the browser URL
    bar is the user-visible sign of the handshake.

## Post-quantum (context, not spoken)
- NIST published first post-quantum standards Aug 2024 (FIPS 203/204/205).
  Not in the 60-second script; kept for future follow-up videos.
