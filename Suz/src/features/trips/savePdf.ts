import { Directory, File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { Platform } from "react-native";

export async function savePdf(bytes: Uint8Array, filename: string) {
  if (Platform.OS === "android") {
    try {
      const folder = await Directory.pickDirectoryAsync();
      const file = folder.createFile(filename, "application/pdf");
      file.write(bytes);
      return "PDF seçdiyiniz qovluğa saxlanıldı.";
    } catch (error) {
      if (error instanceof Error && /picker.*cancel/i.test(error.message))
        return "";
      throw error;
    }
  }
  if (!(await Sharing.isAvailableAsync()))
    throw new Error("Sharing unavailable");
  const file = new File(Paths.cache, filename);
  file.create({ overwrite: true });
  try {
    file.write(bytes);
    await Sharing.shareAsync(file.uri, {
      mimeType: "application/pdf",
      UTI: "com.adobe.pdf",
    });
  } finally {
    if (file.exists) file.delete();
  }
  return "";
}
