import csv
import sys
import os

def csv_to_js_array(input_file, output_file="output.js", var_name="commandes"):
    values = []

    with open(input_file, newline='', encoding='utf-8') as csvfile:
        reader = csv.reader(csvfile)
        for row in reader:
            if row:  # éviter les lignes vides
                values.append(row[0].strip())

    with open(output_file, "w", encoding="utf-8") as f:
        f.write(f"const {var_name} = [\n")
        for i, val in enumerate(values):
            comma = "," if i < len(values) - 1 else ""
            f.write(f'  "{val}"{comma}\n')
        f.write("];\n")

    print(f"Fichier généré : {output_file}")

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python script.py fichier.csv [output.js] [nom_variable]")
        sys.exit(1)

    input_csv = sys.argv[1]
    output_js = sys.argv[2] if len(sys.argv) > 2 else "output.js"
    var_name = sys.argv[3] if len(sys.argv) > 3 else "commandes"

    if not os.path.exists(input_csv):
        print("Fichier CSV introuvable !")
        sys.exit(1)

    csv_to_js_array(input_csv, output_js, var_name)