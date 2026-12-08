#pragma once

#include <filesystem>
#include <string>

namespace yedit {

inline std::string file_extension(const std::filesystem::path& path) {
    return path.extension().string();
}

inline std::string file_name(const std::filesystem::path& path) {
    return path.filename().string();
}

inline bool is_regular_file(const std::filesystem::path& path) {
    return std::filesystem::is_regular_file(path);
}

} // namespace yedit
