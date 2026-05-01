from app import create_app
from app.services.tcp_server import start_tcp_server
import threading

app = create_app()

if __name__ == '__main__':
    # 启动TCP服务端（传入 app）
    tcp_thread = threading.Thread(target=start_tcp_server, args=(app,))
    tcp_thread.daemon = True
    tcp_thread.start()

    # 启动Flask HTTP服务（关闭调试模式以避免多进程问题）
    app.run(host='0.0.0.0', port=5000, debug=False)