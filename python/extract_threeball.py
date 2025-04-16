# python/extract_threeball.py
import json
import pandas as pd
import os
import sys

public_csv = os.path.join(os.getcwd(), 'public', 'csv', 'past_winning_results.csv')

def extract_threeball(number):
    df = pd.read_csv(public_csv)
    number = str(number)
    ball_column = 'threeBall'
    df[ball_column] = df[ball_column].astype(str)
    matching_rows = df[df[ball_column] == number]

    if len(matching_rows) == 0:
        result = {
            'frequency': 0,
            'recentWins': []
        }
        return json.dumps(result)

    recent_wins = []
    for index, row in matching_rows.head(5).iterrows():
        recent_wins.append({
            'game': row['game'],
            'date': row['date']
        })

    frequency = len(matching_rows)

    result = {
        'frequency': frequency,
        'recentWins': recent_wins
    }

    return json.dumps(result)

if __name__ == '__main__':
    if len(sys.argv) < 2:
        print("Please provide the number as a command-line argument.")
    else:
        number = sys.argv[1]
        extractValue = extract_threeball(number)
        print(extractValue)