def check_even_odd(number:
    if not isinstance(number, (int, float)):
        raise TypeError("Input must be a number")
    
    if number % 2 == 0:
        return "Even"
    else:
        return "Odd"

if __name__ == "__main__":
    import sys
    if len(sys.argv) > 1:
        try:
            num = float(sys.argv[1])
            if num.is_integer():
                num = int(num)
            print(f"{num} is {check_even_odd(num)}")
        except ValueError:
            print("Please provide a valid number.")
