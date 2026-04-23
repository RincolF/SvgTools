lines = open(r'C:\Users\24174\Desktop\左边\SvgTools\editor.html', 'r', encoding='utf-8').readlines()
new_lines = lines[:1839] + lines[2258:]
open(r'C:\Users\24174\Desktop\左边\SvgTools\editor.html', 'w', encoding='utf-8').writelines(new_lines)
print('Done. Removed', len(lines) - len(new_lines), 'lines')
