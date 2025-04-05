import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils"; // Import cn nếu dùng
import {
  CheckCircle,
  Search,
  CalendarCheck,
  MessageCircleCode,
  Users,
  BookOpenText,
  GraduationCap,
  UserCheck,
} from "lucide-react";
import Link from "next/link";

// Component Placeholder cho hình ảnh
const ImagePlaceholder = ({
  className = "h-64",
  text = "Ảnh Minh Họa",
}: {
  className?: string;
  text?: string;
}) => (
  <div
    className={cn(
      "flex items-center justify-center bg-secondary border border-dashed border-border rounded-lg text-sm text-muted-foreground",
      className
    )}
  >
    {text}
  </div>
);

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-[100dvh]">
      <main className="flex-1">
        {/* --- Hero Section --- */}
        <section className="w-full py-20 md:py-32 lg:py-40 xl:py-48 bg-gradient-to-b from-background via-background to-muted/30">
          {/* Sử dụng padding, không dùng container */}
          <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12">
            {/* Optional: Giới hạn chiều rộng tối đa bên trong nếu cần */}
            <div className="grid gap-6 lg:grid-cols-2 lg:gap-12 xl:gap-16 items-center max-w-7xl mx-auto">
              <ImagePlaceholder
                className="mx-auto aspect-video overflow-hidden rounded-xl object-cover sm:w-full lg:order-last lg:aspect-square h-auto"
                text="Ảnh Hero Chính"
              />
              <div className="flex flex-col justify-center space-y-4 text-center lg:text-left">
                <div className="space-y-2">
                  <h1 className="text-3xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none">
                    Kết nối Gia sư và Học viên hiệu quả với{" "}
                    <span className="text-primary">Tutor Pro</span>
                  </h1>
                  <p className="max-w-[600px] text-muted-foreground md:text-xl mx-auto lg:mx-0">
                    Nền tảng toàn diện giúp bạn dễ dàng tìm kiếm gia sư phù hợp,
                    quản lý lịch học linh hoạt và tương tác trực tuyến liền
                    mạch.
                  </p>
                </div>
                <div className="flex flex-col gap-2 min-[400px]:flex-row justify-center lg:justify-start">
                  <Button size="lg" asChild>
                    <Link href="/register">Bắt đầu ngay</Link>
                  </Button>
                  <Button size="lg" variant="outline" asChild>
                    <Link href="/tutors">Tìm Gia sư</Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* --- Giới thiệu Vấn đề / Giải pháp --- */}
        <section className="w-full py-16 md:py-24 lg:py-32 bg-background">
          <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12">
            {/* Giữ max-width cho nội dung chính giữa để dễ đọc */}
            <div className="max-w-5xl mx-auto">
              <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
                <div className="space-y-2">
                  <div className="inline-block rounded-lg bg-muted px-3 py-1 text-sm">
                    Về Tutor Pro
                  </div>
                  <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl">
                    Tại sao chọn chúng tôi?
                  </h2>
                  <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                    Việc tìm kiếm gia sư chất lượng hoặc học viên phù hợp có thể
                    mất thời gian và không hiệu quả. Tutor Pro đơn giản hóa quy
                    trình này bằng các công cụ mạnh mẽ và giao diện thân thiện.
                  </p>
                </div>
              </div>
              <div className="grid items-center gap-6 lg:grid-cols-2 lg:gap-12">
                <ImagePlaceholder
                  className="mx-auto aspect-video overflow-hidden rounded-xl object-cover object-center sm:w-full lg:order-last h-auto"
                  text="Ảnh Mô tả"
                />
                <div className="flex flex-col justify-center space-y-4">
                  <ul className="grid gap-6">
                    <li>
                      <div className="grid gap-1">
                        <h3 className="text-xl font-bold">
                          Tìm kiếm Thông minh
                        </h3>
                        <p className="text-muted-foreground">
                          Dễ dàng lọc và tìm kiếm gia sư/học viên theo môn học,
                          trình độ, khu vực và thời gian phù hợp.
                        </p>
                      </div>
                    </li>
                    <li>
                      <div className="grid gap-1">
                        <h3 className="text-xl font-bold">Quản lý Linh hoạt</h3>
                        <p className="text-muted-foreground">
                          Lên lịch, theo dõi tiến độ học tập và quản lý tài liệu
                          học tập một cách tập trung và hiệu quả.
                        </p>
                      </div>
                    </li>
                    <li>
                      <div className="grid gap-1">
                        <h3 className="text-xl font-bold">
                          Tương tác Tích hợp
                        </h3>
                        <p className="text-muted-foreground">
                          Trao đổi trực tiếp qua chat và thực hiện các buổi học
                          video call ngay trên nền tảng.
                        </p>
                      </div>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* --- Tính năng nổi bật --- */}
        <section className="w-full py-16 md:py-24 lg:py-32 bg-muted/40">
          <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12">
            {/* Optional: Thêm max-width để giới hạn grid trên màn hình cực lớn */}
            <div className="max-w-7xl mx-auto">
              <div className="space-y-3 text-center mb-12">
                <h2 className="text-3xl font-bold tracking-tighter md:text-4xl/tight">
                  Các tính năng được thiết kế cho bạn
                </h2>
                <p className="mx-auto max-w-[700px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  Tutor Pro cung cấp đầy đủ công cụ để hỗ trợ quá trình dạy và
                  học trực tuyến của bạn.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                <Card>
                  <CardHeader className="flex flex-row items-center gap-4 pb-2">
                    <Search className="h-8 w-8 text-primary" />
                    <CardTitle>Hồ sơ Chi tiết</CardTitle>
                  </CardHeader>
                  <CardContent>
                    Gia sư và học viên có thể tạo hồ sơ đầy đủ thông tin, kinh
                    nghiệm và mục tiêu học tập.
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center gap-4 pb-2">
                    <CalendarCheck className="h-8 w-8 text-primary" />
                    <CardTitle>Lên lịch Thông minh</CardTitle>
                  </CardHeader>
                  <CardContent>
                    Dễ dàng đặt lịch học, xem lịch trống và nhận thông báo nhắc
                    nhở tự động.
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center gap-4 pb-2">
                    <MessageCircleCode className="h-8 w-8 text-primary" />
                    <CardTitle>Chat & Gọi Video</CardTitle>
                  </CardHeader>
                  <CardContent>
                    Trao đổi nhanh chóng qua hệ thống chat tích hợp và thực hiện
                    buổi học qua video call.
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center gap-4 pb-2">
                    <BookOpenText className="h-8 w-8 text-primary" />
                    <CardTitle>Quản lý Tài liệu</CardTitle>
                  </CardHeader>
                  <CardContent>
                    Tải lên và chia sẻ tài liệu học tập một cách an toàn và
                    thuận tiện.
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center gap-4 pb-2">
                    <GraduationCap className="h-8 w-8 text-primary" />
                    <CardTitle>Dành cho Mọi Cấp độ</CardTitle>
                  </CardHeader>
                  <CardContent>
                    Hỗ trợ đa dạng môn học và trình độ, từ phổ thông đến luyện
                    thi chuyên sâu.
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center gap-4 pb-2">
                    <UserCheck className="h-8 w-8 text-primary" />
                    <CardTitle>Xác thực & Đánh giá</CardTitle>
                  </CardHeader>
                  <CardContent>
                    Hệ thống đánh giá giúp xây dựng uy tín và đảm bảo chất lượng
                    gia sư, học viên.
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </section>

        {/* --- Cách thức hoạt động --- */}
        <section className="w-full py-16 md:py-24 lg:py-32">
          <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12">
            {/* Giữ max-width cho grid này */}
            <div className="max-w-5xl mx-auto">
              <h2 className="text-3xl font-bold tracking-tighter text-center mb-12 sm:text-4xl md:text-5xl">
                Bắt đầu chỉ với 3 bước đơn giản
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
                <div className="flex flex-col items-center text-center">
                  <div className="mb-4 rounded-full bg-primary p-3 text-primary-foreground">
                    <Users className="h-6 w-6" />
                  </div>
                  <h3 className="mb-2 text-xl font-bold">1. Đăng ký</h3>
                  <p className="text-muted-foreground">
                    Tạo tài khoản Gia sư hoặc Học viên miễn phí chỉ trong vài
                    phút.
                  </p>
                  <ImagePlaceholder
                    className="w-full h-32 mt-4"
                    text="Ảnh Bước 1"
                  />
                </div>
                <div className="flex flex-col items-center text-center">
                  <div className="mb-4 rounded-full bg-primary p-3 text-primary-foreground">
                    <Search className="h-6 w-6" />
                  </div>
                  <h3 className="mb-2 text-xl font-bold">2. Tìm kiếm</h3>
                  <p className="text-muted-foreground">
                    Sử dụng bộ lọc để tìm kiếm người phù hợp với nhu cầu của
                    bạn.
                  </p>
                  <ImagePlaceholder
                    className="w-full h-32 mt-4"
                    text="Ảnh Bước 2"
                  />
                </div>
                <div className="flex flex-col items-center text-center">
                  <div className="mb-4 rounded-full bg-primary p-3 text-primary-foreground">
                    <CheckCircle className="h-6 w-6" />
                  </div>
                  <h3 className="mb-2 text-xl font-bold">3. Kết nối & Học</h3>
                  <p className="text-muted-foreground">
                    Chat, lên lịch và bắt đầu các buổi học hiệu quả ngay trên
                    nền tảng.
                  </p>
                  <ImagePlaceholder
                    className="w-full h-32 mt-4"
                    text="Ảnh Bước 3"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* --- Testimonials (Placeholder) --- */}
        <section className="w-full py-16 md:py-24 lg:py-32 bg-muted/40">
          <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12">
            <div className="max-w-7xl mx-auto">
              <div className="space-y-3 text-center mb-12">
                <h2 className="text-3xl font-bold tracking-tighter md:text-4xl/tight">
                  Học viên và Gia sư nói gì về Tutor Pro?
                </h2>
                <p className="mx-auto max-w-[700px] text-muted-foreground md:text-xl/relaxed">
                  Lắng nghe chia sẻ thực tế từ cộng đồng người dùng của chúng
                  tôi.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                <Card>
                  <CardContent className="pt-6">
                    <blockquote className="text-lg font-semibold leading-snug">
                      “Nhờ Tutor Pro, tôi đã tìm được gia sư Toán tuyệt vời giúp
                      tôi cải thiện điểm số rõ rệt.”
                    </blockquote>
                    <div className="mt-4 text-sm text-muted-foreground">
                      - Học viên An Nhiên
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <blockquote className="text-lg font-semibold leading-snug">
                      “Nền tảng dễ sử dụng, giúp tôi quản lý lịch dạy và kết nối
                      với học viên hiệu quả hơn.”
                    </blockquote>
                    <div className="mt-4 text-sm text-muted-foreground">
                      - Gia sư Minh Tuấn
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <blockquote className="text-lg font-semibold leading-snug">
                      “Tính năng chat và video call rất tiện lợi cho việc trao
                      đổi và dạy học trực tuyến.”
                    </blockquote>{" "}
                    <div className="mt-4 text-sm text-muted-foreground">
                      - Học viên Bảo Châu
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </section>

        {/* --- Final CTA --- */}
        <section className="w-full py-20 md:py-32 lg:py-40 border-t">
          <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12">
            {/* Giữ max-width cho phần text và nút để căn giữa đẹp hơn */}
            <div className="max-w-3xl mx-auto text-center">
              <div className="space-y-3">
                <h2 className="text-3xl font-bold tracking-tighter md:text-5xl">
                  Sẵn sàng nâng tầm việc dạy và học?
                </h2>
                <p className="mx-auto max-w-[600px] text-muted-foreground md:text-xl/relaxed">
                  Tham gia cộng đồng Tutor Pro ngay hôm nay để trải nghiệm sự
                  khác biệt.
                </p>
              </div>
              <div className="mt-8 flex flex-col sm:flex-row gap-2 justify-center">
                <Button size="lg" asChild>
                  <Link href="/register?role=STUDENT">
                    Đăng ký làm Học viên
                  </Link>
                </Button>
                <Button size="lg" variant="secondary" asChild>
                  <Link href="/register?role=TUTOR">Đăng ký làm Gia sư</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
