import json
import pandas as pd
import os

public_csv = os.path.join(os.getcwd(), 'public', 'csv', 'past_winning_results.csv')

def extract():
    df = pd.read_csv(public_csv)
    array_of_dicts = df.to_dict(orient='records')
    result = json.dumps(array_of_dicts)
    print(result)


if __name__ == '__main__':
    extract()

