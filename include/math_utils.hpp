#pragma once

#include <cmath>
#include <type_traits>

namespace yedit {

template <typename T>
constexpr T clamp(T value, T low, T high) {
    return value < low ? low : (value > high ? high : value);
}

template <typename T, typename U>
constexpr auto lerp(T start, T end, U amount) {
    return start + (end - start) * amount;
}

template <typename T>
bool nearly_equal(T left, T right, T epsilon = static_cast<T>(1e-6)) {
    static_assert(std::is_floating_point<T>::value,
                  "nearly_equal requires a floating-point type");
    return std::abs(left - right) <= epsilon;
}

} // namespace yedit
