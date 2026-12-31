from vendor.tinyupload import upload


def publish(report_path):
    upload(report_path, "https://storage.example.test/reports")
