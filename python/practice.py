import random
number = random.randint(1,100)
guess = None
for i in range(1,8):
    while guess != number:
        print("=============================================================")
        print("Attempt", i, "of 7")
        print("=============================================================")
        guess = int(input("Guess a number between 1 and 100: "))
        if guess < number:
            print("Too low!")
            print("You have", 7-i, "tries left.")
            i=i+1
        elif guess > number:
            print("Too high!")
            print("You have", 7-i, "tries left.")
            i=i+1
        else:
            print("Congratulations! You guessed it!")
            break
        if i == 8:
            print("You have run out of tries. The number was", number, ".")
            break
    print("The number was", number, ".")
    print("You took", i-1, "tries to guess the number.")
    print("Do you want to play again? (yes(y)/no(n))")
    play_again = input()
    if play_again == "yes" or play_again == "y":
        number = random.randint(1,100)
        guess = None
        i = 0
    else:
        break