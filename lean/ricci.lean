namespace TensorScript
-- Concrete integer components in row-major order.
-- I · V -> V · source line 3
def n0_0 : Int := 1
def n0_1 : Int := 0
def n0_2 : Int := 0
def n0_3 : Int := 1
-- g · [V* V*] · source line 4
def n1_0 : Int := 1
def n1_1 : Int := 0
def n1_2 : Int := 0
def n1_3 : Int := 1
-- P · [V V* V* V*] · source line 5
def n2_0 : Int := n0_0 * n1_0
def n2_1 : Int := n0_0 * n1_1
def n2_2 : Int := n0_1 * n1_0
def n2_3 : Int := n0_1 * n1_1
def n2_4 : Int := n0_0 * n1_2
def n2_5 : Int := n0_0 * n1_3
def n2_6 : Int := n0_1 * n1_2
def n2_7 : Int := n0_1 * n1_3
def n2_8 : Int := n0_2 * n1_0
def n2_9 : Int := n0_2 * n1_1
def n2_10 : Int := n0_3 * n1_0
def n2_11 : Int := n0_3 * n1_1
def n2_12 : Int := n0_2 * n1_2
def n2_13 : Int := n0_2 * n1_3
def n2_14 : Int := n0_3 * n1_2
def n2_15 : Int := n0_3 * n1_3
-- Q · [V V* V* V*] · source line 6
def n3_0 : Int := n0_0 * n1_0
def n3_1 : Int := n0_1 * n1_0
def n3_2 : Int := n0_0 * n1_1
def n3_3 : Int := n0_1 * n1_1
def n3_4 : Int := n0_0 * n1_2
def n3_5 : Int := n0_1 * n1_2
def n3_6 : Int := n0_0 * n1_3
def n3_7 : Int := n0_1 * n1_3
def n3_8 : Int := n0_2 * n1_0
def n3_9 : Int := n0_3 * n1_0
def n3_10 : Int := n0_2 * n1_1
def n3_11 : Int := n0_3 * n1_1
def n3_12 : Int := n0_2 * n1_2
def n3_13 : Int := n0_3 * n1_2
def n3_14 : Int := n0_2 * n1_3
def n3_15 : Int := n0_3 * n1_3
-- R · [V V* V* V*] · source line 7
def n4_0 : Int := n2_0 - n3_0
def n4_1 : Int := n2_1 - n3_1
def n4_2 : Int := n2_2 - n3_2
def n4_3 : Int := n2_3 - n3_3
def n4_4 : Int := n2_4 - n3_4
def n4_5 : Int := n2_5 - n3_5
def n4_6 : Int := n2_6 - n3_6
def n4_7 : Int := n2_7 - n3_7
def n4_8 : Int := n2_8 - n3_8
def n4_9 : Int := n2_9 - n3_9
def n4_10 : Int := n2_10 - n3_10
def n4_11 : Int := n2_11 - n3_11
def n4_12 : Int := n2_12 - n3_12
def n4_13 : Int := n2_13 - n3_13
def n4_14 : Int := n2_14 - n3_14
def n4_15 : Int := n2_15 - n3_15
-- Ric · [V* V*] · source line 8
def n5_0 : Int := (n4_0 + n4_10)
def n5_1 : Int := (n4_1 + n4_11)
def n5_2 : Int := (n4_4 + n4_14)
def n5_3 : Int := (n4_5 + n4_15)
theorem claim1_0 : n5_0 = n1_0 := by decide +kernel
theorem claim1_1 : n5_1 = n1_1 := by decide +kernel
theorem claim1_2 : n5_2 = n1_2 := by decide +kernel
theorem claim1_3 : n5_3 = n1_3 := by decide +kernel
end TensorScript
