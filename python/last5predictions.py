import csv
import sys
import json
import os

def main():
    if len(sys.argv) < 2:
        print('result: {"error": "No number provided as argument."}')
        return

    search_number = sys.argv[1]
    matches = []

    script_dir = os.path.dirname(os.path.abspath(__file__))
    csv_file = os.path.join(script_dir, "..", "public", "csv", "past_winning_results.csv")
    print(csv_file)
    if not os.path.exists(csv_file):
        print('result: {"error": "CSV file not found."}')
        return


    with open(csv_file, newline='', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        for row in reader:
            if (row['threeBall'] == search_number or row['fourBall'] == search_number):
                matches.append(row)
                if len(matches) == 5:
                    break

    if matches:
        print(f"result: {json.dumps({'result': matches})}")
    else:
        print(f'result: {json.dumps({"error": "Number not found in last 5 predictions."})}')

if __name__ == "__main__":
    main()