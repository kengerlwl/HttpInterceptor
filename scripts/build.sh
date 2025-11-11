#!/bin/bash
# HTTP Request Interceptor 打包脚本
# 用于创建可发布的 Chrome 扩展 ZIP 包

set -e  # 遇到错误立即退出

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 获取项目根目录
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
SRC_DIR="$PROJECT_ROOT/src"
DIST_DIR="$PROJECT_ROOT/dist"

echo -e "${BLUE}╔════════════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║        HTTP Request Interceptor - 打包脚本                    ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════════════════╝${NC}"
echo ""

# 检查 src 目录是否存在
if [ ! -d "$SRC_DIR" ]; then
    echo -e "${RED}❌ 错误: src 目录不存在${NC}"
    exit 1
fi

# 检查 manifest.json 是否存在
if [ ! -f "$SRC_DIR/manifest.json" ]; then
    echo -e "${RED}❌ 错误: manifest.json 文件不存在${NC}"
    exit 1
fi

# 读取版本号
VERSION=$(grep -o '"version": *"[^"]*"' "$SRC_DIR/manifest.json" | grep -o '[0-9.]*')
echo -e "${GREEN}📦 当前版本: v${VERSION}${NC}"
echo ""

# 创建 dist 目录
echo -e "${YELLOW}🔨 创建 dist 目录...${NC}"
rm -rf "$DIST_DIR"
mkdir -p "$DIST_DIR"

# 创建 ZIP 包
ZIP_NAME="http-request-interceptor-v${VERSION}.zip"
ZIP_PATH="$DIST_DIR/$ZIP_NAME"

echo -e "${YELLOW}📦 打包扩展...${NC}"
cd "$SRC_DIR"
zip -r "$ZIP_PATH" . \
    -x "*.DS_Store" \
    -x "*.git*" \
    -x "node_modules/*" \
    -x "*.log"

# 检查打包是否成功
if [ -f "$ZIP_PATH" ]; then
    FILE_SIZE=$(du -h "$ZIP_PATH" | cut -f1)
    echo ""
    echo -e "${GREEN}✅ 打包成功！${NC}"
    echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${GREEN}📦 文件名: ${ZIP_NAME}${NC}"
    echo -e "${GREEN}📁 路径: ${ZIP_PATH}${NC}"
    echo -e "${GREEN}📊 大小: ${FILE_SIZE}${NC}"
    echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo ""
    echo -e "${BLUE}📋 下一步:${NC}"
    echo -e "  1. 测试扩展: 在 Chrome 中加载 src/ 目录"
    echo -e "  2. 发布到 GitHub: git tag v${VERSION} && git push origin v${VERSION}"
    echo -e "  3. 上传到 Chrome Web Store: 使用 ${ZIP_NAME}"
    echo ""
else
    echo -e "${RED}❌ 打包失败${NC}"
    exit 1
fi
