# TMDT3D — Mô phỏng 3D Tương tác Thời gian thực: Trụ sở TMĐT & 10 Humanoid AI Agent

Ứng dụng **Interactive 3D Simulation** (Three.js) mô phỏng thời gian thực hệ sinh thái vận hành Thương mại Điện tử & Logistics:

- **10 AI Agent hình người tự chủ (Humanoid AI Specialists)**: Mặc đồng phục công nghệ, cầm tablet số, có biểu tượng kỹ năng và thanh tiến độ nhiệm vụ phía trên đầu, tự động di chuyển theo luồng State Machine giữa 6 phân khu (nhận lệnh từ GĐ Nguyễn Đức Kiên & PGĐ Phan Bá Định, phân phối đầu việc, chuyển danh sách đơn sang kho, lấy video từ Studio Live, chạy vận đơn gấp, báo cáo hợp đồng sỉ...).
- **Chu kỳ Xe tải & Loading Bay tự động**: Băng chuyền xuất hóa đơn điện tử → đèn tín hiệu cổng xuất hàng chuyển xanh → nhân viên dùng xe đẩy chuyển kiện hàng lên thùng xe → xe tải bật xi-nhan rời bến hòa vào dòng giao thông đô thị, xe tiếp theo lùi vào nhận chuyến mới.
- **Điều khiển mô phỏng**:
  - `📢 Giao lệnh`: Ban Giám đốc phát tia lệnh tới các AI Agent.
  - `⏩ 1x / ⚡ 2x / ⏸️ Dừng`: Điều chỉnh tốc độ mô phỏng.
  - **Theo dõi nhân vật (Follow Cam)**: Nhấn vào bất kỳ AI Agent nào để camera bám theo chuyển động của nhân vật đó qua các phân khu.

## Cách chạy trên máy
1. Nhấp đúp [start_web.bat](start_web.bat) hoặc chạy `python -m http.server 8123`.
2. Mở trình duyệt tại `http://localhost:8123`.
