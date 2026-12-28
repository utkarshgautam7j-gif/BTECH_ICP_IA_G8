#iostream
#include <iostream>

bool isPrime(int n) {
    if (n <= 1) return false;
    if (n <= 3) return true;
    if (n % 2 == 0 || n % 3 == 0) return false;
    for (int i = 5; i * i <= n; i += 6) {
        if (n % i == 0 || n % (i + 2) == 0) return false;
    }
    return true;
}

int getNextPrime(int n) {
    if (n < 2) return 2;
    int next = n + 1;
    while (!isPrime(next)) {
        next++;
    }
    return next;
}

int main() {
    int num;
    std::cout << "Enter a number: ";
    if (std::cin >> num) {
        int nextPrime = getNextPrime(num);
        std::cout << "The next prime number after " << num << " is " << nextPrime << std::endl;
    } else {
        std::cout << "Invalid input." << std::endl;
    }
    return 0;
}
