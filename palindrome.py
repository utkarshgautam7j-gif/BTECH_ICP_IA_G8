def is_palindrome(s: str) -> bool:
    """
    Check whether a given string is a palindrome.
    Ignores non-alphanumeric characters and is case-insensitive.
    """
    cleaned = ''.join(char.lower() for char in s if char.isalnum())
    return cleaned == cleaned[::-1]

if __name__ == '__main__':
    import sys
    if len(sys.argv) > 1:
        input_str = sys.argv[1]
        print(is_palindrome(input_str))
