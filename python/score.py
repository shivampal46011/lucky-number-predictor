import pandas as pd
import os
import json
import sys

public_csv = os.path.join(os.getcwd(), 'public', 'csv', 'past_winning_results.csv')

def getComparison(number):
    data = pd.read_csv(public_csv)
    number_data = data[data['number'] == number]

    if len(number_data) == 0:
        print(f"No data found for number {number}")
        return

    wins = sum(number_data['win/loss'] == 'win')
    losses = sum(number_data['win/loss'] == 'loss')
    total_count = wins + losses

    win_ratio = (wins / total_count) * 100 if total_count != 0 else 100.0

    if losses == 0:
        win_possibility = wins  # No losses, so win possibility is the number of wins
    else:
        win_possibility = round(wins / losses)

    result = {
        'number': number,
        'wins': wins,
        'losses': losses,
        'ratio': f"{win_ratio:.2f}%",
        'win_possibility': f"{win_possibility}x"
    }

    print(json.dumps(result))

if __name__ == '__main__':
    if len(sys.argv) < 2:
        print("Please provide a number as an argument.")
    else:
        number = int(sys.argv[1])
        getComparison(number)