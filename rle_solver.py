import re

def rle_encode(data: str) -> str:
    """
    Robust Run-Length Encodes the given string using a separator.
    Example: 'AAABBC' -> '3:A2:B1:C'
    Example with digits: '11122' -> '3:12:2'
    """
    if not isinstance(data, str):
        raise TypeError("Input must be a string.")
    if not data:
        return ""

    encoded = []
    count = 1

    for i in range(1, len(data)):
        if data[i] == data[i - 1]:
            count += 1
        else:
            # Using a separator ':' to handle digits safely
            encoded.append(f"{count}:{data[i - 1]}")
            count = 1
    encoded.append(f"{count}:{data[-1]}")

    return "".join(encoded)


def rle_decode(encoded: str) -> str:
    """
    Decodes a Run-Length Encoded string that uses the ':' separator.
    """
    if not isinstance(encoded, str):
        raise TypeError("Input must be a string.")
    if not encoded:
        return ""

    # Using regex to find pattern of 'digits' followed by ':' followed by 'any character'
    # . doesn't match newline by default, so we use [\s\S] or re.DOTALL
    segments = re.findall(r'(\d+):([\s\S])', encoded)
    
    decoded = []
    for count, char in segments:
        decoded.append(char * int(count))
        
    return "".join(decoded)

if __name__ == "__main__":
    print("--- RLE Robust Encoder/Decoder ---")
    
    # 1. User Input Test
    try:
        text = input("Enter text to encode: ")
        if text:
            encoded_text = rle_encode(text)
            decoded_text = rle_decode(encoded_text)

            print(f"\nResults for your input:")
            print(f"Encoded: {encoded_text}")
            print(f"Decoded: {decoded_text}")
            print(f"Verified: {'Match!' if text == decoded_text else 'Mismatch!'}")
    except EOFError:
        pass # Handle case where input is not available

    # 2. Automated Test Cases
    print("\nRunning automated test suite...")
    test_strings = [
        "AAABBC",       # Normal text
        "11122",        # Digits (The tricky case!)
        "  !!!  ",      # Special chars and spaces
        "A",            # Single char
        "AABBBCCCCCDD" # Longer runs
    ]
    
    for ts in test_strings:
        enc = rle_encode(ts)
        dec = rle_decode(enc)
        status = "PASSED" if ts == dec else "FAILED"
        print(f"[{status}] '{ts}' -> '{enc}' -> '{dec}'")
