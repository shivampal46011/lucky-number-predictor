import json
import pandas as pd
import os
import random

public_csv = os.path.join(os.getcwd(), 'public', 'csv', 'past_winning_results.csv')

def extract(num_rows=100):
    df = pd.read_csv(public_csv)
    if len(df) > num_rows:
        # Shuffle the rows
        df = df.sample(frac=1).reset_index(drop=True)
        # Select the desired number of rows
        df = df.head(num_rows)
    array_of_dicts = df.to_dict(orient='records')
    result = json.dumps(array_of_dicts)
    print(result)

if __name__ == '__main__':
    # You can change the number of rows here
    extract(num_rows=100)