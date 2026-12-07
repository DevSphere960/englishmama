<!doctype html>
<html lang="en">
<body style="margin:0;padding:24px;background:#f7f5f2;font-family:Helvetica,Arial,sans-serif;color:#17151b;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;">
    <tr>
      <td style="height:6px;background:linear-gradient(90deg,#e0067a 50%,#ffd21f 50%);background-color:#e0067a;"></td>
    </tr>
    <tr>
      <td style="padding:28px 28px 8px;">
        <p style="margin:0 0 4px;font-size:12px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;color:#e0067a;">English Mama</p>
        <h1 style="margin:0;font-size:22px;line-height:1.3;">{{ $subjectLine }}</h1>
      </td>
    </tr>
    <tr>
      <td style="padding:12px 28px 28px;font-size:15px;line-height:1.6;">
        <p style="margin:0 0 12px;">Hi {{ $recipientName }},</p>
        {!! nl2br(e($body)) !!}
        <p style="margin:24px 0 0;">
          <a href="{{ url('/student') }}" style="display:inline-block;padding:10px 18px;border-radius:999px;background:#e0067a;color:#ffffff;text-decoration:none;font-weight:bold;">Open my dashboard</a>
        </p>
      </td>
    </tr>
  </table>
</body>
</html>
