#!/bin/bash
set -e

cd "/Users/ivscode/Documents/4. САЙТ АЗИЯ ТУР"

echo "→ Проверка входа в GitHub..."
if ! gh auth status >/dev/null 2>&1; then
  echo ""
  echo "Нужно войти в GitHub. Следуйте подсказкам:"
  gh auth login
fi

USER=$(gh api user -q .login)
REPO="aziya-tur-site"

echo "→ GitHub пользователь: $USER"

if git remote get-url origin >/dev/null 2>&1; then
  echo "→ Отправка на GitHub..."
  git push -u origin main
else
  echo "→ Создание репозитория $REPO..."
  gh repo create "$REPO" --public --source=. --remote=origin --push
fi

echo "→ Включение GitHub Pages..."
gh api "repos/$USER/$REPO/pages" -X POST \
  -f build_type=legacy \
  -f "source[branch]=main" \
  -f "source[path]=/" 2>/dev/null || echo "(Pages уже включены)"

echo ""
echo "============================================"
echo "  Сайт будет доступен через 1-2 минуты:"
echo "  https://$USER.github.io/$REPO/"
echo "============================================"
echo ""
echo "Домен asiatour.ru подключите в Settings → Pages → Custom domain"
