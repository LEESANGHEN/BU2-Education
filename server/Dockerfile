# BU2 교육센터 API (로그인·승인·진도). 외부로 포트를 열지 않고 web(nginx) 컨테이너만 부른다.
FROM python:3.12-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 EDU_DB=/data/edu.sqlite3 EDU_CATALOG=/media/catalog.json
RUN useradd -u 10001 -M -s /usr/sbin/nologin app && mkdir -p /data && chown 10001:10001 /data
WORKDIR /srv
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY app ./app
USER 10001
EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=5s --retries=3 CMD python -c "import urllib.request;urllib.request.urlopen('http://127.0.0.1:8000/api/health',timeout=3)"
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "1", "--no-server-header"]
