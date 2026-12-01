#!/usr/bin/env sh

# 确保脚本抛出遇到的错误
set -e

# 生成静态文件
npm run docs:build

# 进入生成的文件夹
cd ./dist

# 如果是发布到自定义域名
# echo 'www.example.com' > CNAME

git init
git add -A
git commit -m 'deploy'

# 如果发布到 https://<USERNAME>.github.io
# git push -f git@github.com:<USERNAME>/<USERNAME>.github.io.git master

# 如果发布到 https://<USERNAME>.github.io/<REPO>
# 用 HEAD:gh-pages 而非 master:gh-pages：本机 init.defaultBranch 可能是 main，
# 写死分支名会导致 "src refspec master does not match any" 而部署失败。
git push -f git@github.com:maqingbo/web-apis.git HEAD:gh-pages

cd -